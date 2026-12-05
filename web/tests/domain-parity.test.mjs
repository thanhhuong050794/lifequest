import assert from 'node:assert/strict';
import test from 'node:test';
import {reference} from './reference-loader.mjs';
import * as webSchemas from '../js/domain/schemas.js';
import * as webQuest from '../js/domain/services/questService.js';
import * as webSystem from '../js/domain/services/systemQuestService.js';
import * as webSkill from '../js/domain/services/skillService.js';
import * as webGear from '../js/domain/services/equipmentService.js';
import * as webCombat from '../js/domain/services/combatService.js';
import {planAchievementSettlement} from '../js/domain/services/planAchievementSettlement.js';
import {EQUIPMENT_CATALOG} from '../js/domain/catalog/items.js';
import {CHARACTER_CLASSES} from '../js/domain/catalog/classes.js';
import {SKILLS} from '../js/domain/catalog/skills.js';
import {ACHIEVEMENTS} from '../js/domain/catalog/achievements.js';
import {CAMPAIGN_CHAPTERS} from '../js/domain/catalog/campaign.js';
import {CHARACTER_CLASS_IDS, QUEST_DIFFICULTIES, QUEST_CATEGORIES, QUEST_TYPES} from '../js/domain/types.js';
import {profile, inventory, quest, completion, timestamp, today, settlement, freezeDeep} from './fixtures.mjs';

const original = Object.fromEntries(await Promise.all([
  'schemas', 'services/questService', 'services/systemQuestService', 'services/skillService',
  'services/equipmentService', 'services/combatService', 'services/achievementService',
].map(async name => [name, await reference(name)])));
const refQuest = original['services/questService'];
const refSkill = original['services/skillService'];
const refCombat = original['services/combatService'];

function outcome(fn) {
  try { return {ok: true, value: fn()}; }
  catch (error) { return {ok: false, message: error.message}; }
}
function sameResult(actual, expected, label) {
  assert.deepEqual(outcome(actual), outcome(expected), label);
}

test('all catalog values, enums, rules and existing runtime export names match TypeScript', async () => {
  for (const name of ['types', 'rules', 'catalog/classes', 'catalog/skills', 'catalog/items', 'catalog/achievements',
    'catalog/campaign', 'catalog/systemQuests/index', 'catalog/systemQuests/dailyQuests',
    'catalog/systemQuests/weeklyQuests', 'catalog/systemQuests/mainQuests', 'catalog/systemQuests/sideQuests',
    'services/activityService', 'services/statsService', 'services/characterService', 'services/recurrence',
    'services/levelService', 'services/passiveService', 'services/rewardNotice', 'services/rewardService',
    'services/questService', 'services/skillService', 'services/systemQuestService', 'services/combatService',
    'services/equipmentService', 'services/achievementService']) {
    const ref = await reference(name);
    const actual = await import(new URL(`../js/domain/${name}.js`, import.meta.url));
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(ref).sort(), name);
    for (const key of Object.keys(ref)) if (typeof ref[key] !== 'function') assert.deepEqual(actual[key], ref[key], `${name}.${key}`);
  }
});

test('2,592 quest/class/passive combinations match the reference breakdown and progression', () => {
  let compared = 0;
  for (const classId of CHARACTER_CLASS_IDS) for (const difficulty of QUEST_DIFFICULTIES)
  for (const category of QUEST_CATEGORIES) for (const questType of QUEST_TYPES) for (const rank of [1, 3, 5]) {
    const local = today();
    const day = `day:2026-11-18`, week = 'week:2026-11-16';
    const inputQuest = {id: 'q', title: 'Read', description: '', category, difficulty, questType, createdAt: timestamp};
    const candidate = webQuest.createQuest(inputQuest);
    assert.deepEqual(candidate, refQuest.createQuest(inputQuest));
    const recurring = questType === 'daily' || questType === 'weekly';
    const occurrence = recurring ? {id: 'o', questId: 'q', periodKey: questType === 'daily' ? day : week,
      status: 'active', experienceReward: candidate.experienceReward, goldReward: candidate.goldReward,
      createdAt: timestamp, completedAt: null} : null;
    const otherDaily = quest({id: 'other', questType: 'daily', recurrence: 'daily'});
    const earlier = {id: 'earlier', questId: 'other', periodKey: day, status: 'completed', experienceReward: 15, goldReward: 5, createdAt: timestamp, completedAt: timestamp};
    const levels = Object.fromEntries(SKILLS.filter(s => s.classId === classId && s.category === 'passive').map(s => [s.id, rank]));
    const input = freezeDeep({...profile(classId), quest: candidate, occurrence, skillLevels: levels,
      completionId: 'done', completedAt: local.toISOString(), unlockedAchievementIds: [], questsCompletedBefore: 0,
      quests: [candidate, otherDaily], occurrences: [earlier, {...earlier, id: 'yesterday', periodKey: 'day:2026-11-17'}]});
    sameResult(() => webQuest.resolveQuestCompletion(input), () => refQuest.resolveQuestCompletion(input), `${classId}/${difficulty}/${category}/${questType}/${rank}`);
    compared++;
  }
  assert.equal(compared, 2592);
});

test('daily/weekly rotation, occurrence creation, history and week boundaries match', () => {
  let actualQuests = [], expectedQuests = [], actualOccurrences = [], expectedOccurrences = [];
  for (const date of [new Date(2026, 10, 18, 23, 59), new Date(2026, 10, 18, 23, 59),
    new Date(2026, 10, 19, 0, 1), new Date(2026, 10, 22, 23, 59), new Date(2026, 10, 23, 0, 1)]) {
    const ids = () => {let n = 0; return () => `${date.toISOString()}:${n++}`;};
    const actual = webSystem.planSystemQuestChanges(actualQuests, date, date.toISOString(), ids());
    const expected = original['services/systemQuestService'].planSystemQuestChanges(expectedQuests, date, date.toISOString(), ids());
    assert.deepEqual(actual, expected);
    const merge = (rows, plan) => [...rows.map(q => plan.updated.find(n => n.id === q.id) ?? q), ...plan.created];
    actualQuests = merge(actualQuests, actual);
    expectedQuests = merge(expectedQuests, expected);
    const occurrences = webQuest.planOccurrences(actualQuests, actualOccurrences, date, ids());
    assert.deepEqual(occurrences, refQuest.planOccurrences(expectedQuests, expectedOccurrences, date, ids()));
    actualOccurrences.push(...occurrences);
    expectedOccurrences.push(...occurrences);
  }
});

test('skill purchases, ranks, active loadout and adventure effects match for every class', () => {
  for (const classId of CHARACTER_CLASS_IDS) {
    let character = {...profile(classId).character, level: 10, unspentSkillPoints: 100};
    let skills = webSkill.planAdventureUnlocks(character, [], timestamp);
    assert.deepEqual(skills, refSkill.planAdventureUnlocks(character, [], timestamp));
    let equipped = [];
    for (const skill of SKILLS.filter(s => s.classId === classId && s.category !== 'adventure')) {
      // Catalog traversal also exercises blocked prerequisites and maximum ranks.
      for (let rank = 0; rank <= skill.maxLevel; rank++) {
        const actual = outcome(() => webSkill.raiseSkillRank(character, skills, skill.id, timestamp));
        assert.deepEqual(actual, outcome(() => refSkill.raiseSkillRank(character, skills, skill.id, timestamp)));
        if (actual.ok) ({character, skills} = actual.value);
      }
      if (skill.category === 'active' && skills.some(s => s.skillId === skill.id)) {
        const next = webSkill.equipActiveSkill(skills, equipped, skill.id);
        assert.deepEqual(next, refSkill.equipActiveSkill(skills, equipped, skill.id));
        equipped = next;
      }
    }
    assert.deepEqual(webSkill.allSkillTreeStatBonuses(skills), refSkill.allSkillTreeStatBonuses(skills));
    assert.deepEqual(webSkill.adventureBonus(skills), refSkill.adventureBonus(skills));
  }
});

test('purchase/equip/replace/unequip and rejection messages match for every catalog item', () => {
  const referenceGear = original['services/equipmentService'];
  for (const item of EQUIPMENT_CATALOG) {
    const input = freezeDeep({player: {...profile().player, gold: 1000}, inventory: inventory(), itemId: item.id, entryId: 'i', purchasedAt: timestamp});
    const bought = webGear.purchaseItemRecord(input);
    assert.deepEqual(bought, referenceGear.purchaseItemRecord(input));
    sameResult(() => webGear.purchaseItemRecord({...input, inventory: bought.inventory}), () => referenceGear.purchaseItemRecord({...input, inventory: bought.inventory}));
    sameResult(() => webGear.purchaseItemRecord({...input, player: {...input.player, gold: 0}}), () => referenceGear.purchaseItemRecord({...input, player: {...input.player, gold: 0}}));
    const equipped = webGear.equipItemRecord(bought.inventory, item.id);
    assert.deepEqual(equipped, referenceGear.equipItemRecord(bought.inventory, item.id));
    assert.deepEqual(webGear.unequipItemRecord(equipped.inventory, item.slot), referenceGear.unequipItemRecord(equipped.inventory, item.slot));
    sameResult(() => webGear.equipItemRecord(inventory(), item.id), () => referenceGear.equipItemRecord(inventory(), item.id));
  }
});

test('all 60 campaign stages match for fixed RNG rolls, skills, victory/defeat/flee and loot', () => {
  for (const classId of CHARACTER_CLASS_IDS) for (const chapter of CAMPAIGN_CHAPTERS) for (const stage of chapter.stages) {
    const character = {...profile(classId).character, level: 10};
    const skills = webSkill.planAdventureUnlocks(character, [], timestamp);
    const bonus = webSkill.adventureBonus(skills);
    const progress = {playerId: 'p', chapterIndex: chapter.index, stagesCleared: stage.stageIndex, updatedAt: timestamp};
    const battle = webCombat.startCampaignBattle(progress, character, inventory(), [], bonus, skills);
    assert.deepEqual(battle, refCombat.startCampaignBattle(progress, character, inventory(), [], bonus, skills));
    for (const roll of [0, 0.2, 0.5, 0.79, 0.99]) {
      for (const action of ['attack', 'run', 'skill']) {
        const id = SKILLS.find(s => s.classId === classId && s.category === 'active').id;
        sameResult(() => webCombat.resolveCampaignAction(battle, action, id, 5, roll, bonus), () => refCombat.resolveCampaignAction(battle, action, id, 5, roll, bonus));
      }
      for (const result of ['victory', 'defeat', 'fled', 'ongoing']) {
        const args = [stage, result, 2, [EQUIPMENT_CATALOG[0].id], EQUIPMENT_CATALOG.map(i => i.id), roll, bonus];
        assert.deepEqual(webCombat.planCampaignRewards(...args), refCombat.planCampaignRewards(...args));
      }
    }
    assert.deepEqual(webCombat.advanceCampaignProgress(progress, stage, timestamp), refCombat.advanceCampaignProgress(progress, stage, timestamp));
  }
});

test('native validation accepts/rejects and normalizes like the original Zod boundaries', t => {
  const item = EQUIPMENT_CATALOG[0];
  const samples = {
    characterStatsSchema: profile().character.stats, characterClassSchema: CHARACTER_CLASSES[0], playerSchema: profile().player,
    characterSchema: profile().character, questSchema: quest(), questOccurrenceSchema: {id: 'o', questId: 'q', periodKey: 'day:2026-11-18', status: 'active', experienceReward: 60, goldReward: 25, createdAt: timestamp, completedAt: null},
    passiveExperienceShareSchema: {skillId: 'trail', experience: 6}, questCompletionSchema: completion(),
    itemSchema: {id: item.id, name: item.id, description: '', rarity: item.rarity, slot: item.slot, statBonuses: item.statBonuses, goldValue: item.price},
    inventoryEntrySchema: {id: 'i', playerId: 'p', itemId: item.id, quantity: 1, acquiredAt: timestamp},
    equipmentSchema: inventory().equipment, skillSchema: SKILLS[0], characterSkillSchema: {characterId: 'c', skillId: 'trail', level: 1, unlockedAt: timestamp},
    milestoneRequirementSchema: ACHIEVEMENTS[0].milestones[0].requirement, achievementMilestoneSchema: ACHIEVEMENTS[0].milestones[0],
    achievementSchema: ACHIEVEMENTS[0], unlockedAchievementSchema: {playerId: 'p', achievementId: 'first-steps', milestoneId: 'first-steps', unlockedAt: timestamp, goldAwarded: 15, experienceAwarded: 20},
    achievementStreakSchema: {playerId: 'p', dailyStreak: 0, dailyLastPeriod: null, weeklyStreak: 0, weeklyLastPeriod: null},
  };
  let compared = 0;
  function check(name, row) {
    const parse = schema => { try {return {ok: true, value: schema.parse(row)};} catch {return {ok: false};} };
    assert.deepEqual(parse(webSchemas[name]), parse(original.schemas[name]), `${name}: ${JSON.stringify(row)}`);
    compared++;
  }
  for (const [name, sample] of Object.entries(samples)) {
    check(name, sample);
    check(name, {...sample, extraField: 'strip'});
    for (const key of Object.keys(sample)) for (const invalid of [undefined, null, '', -1, 0, 1.5, NaN, Infinity, 2 ** 54, false, {}, []]) check(name, {...sample, [key]: invalid});
  }
  for (const time of ['2026-11-18T10:00:00+07:00', '2026-11-18T03:00Z', '2026-11-18T03:00:00.123456Z',
    '2026-11-18T03:00:00', '2026-02-30T03:00:00Z', '2024-02-29T00:00:00Z', '2026-11-18T00:00:00+99:99',
    '0000-01-01T00:00:00Z', '0099-01-01T00:00:00Z', '2026-11-18T24:00:00Z']) check('playerSchema', {...samples.playerSchema, createdAt: time});
  assert.ok(compared > 1000);
  t.diagnostic(`${compared} boundary inputs compared with Zod`);
});

test('settlement planner matches the former I/O orchestrator calculation in every scope', () => {
  const ref = original['services/achievementService'];
  for (const scope of ['quest', 'collection', 'equipment', 'attributes']) for (const level of [1, 4, 5, 10]) {
    const input = freezeDeep(settlement({scope, character: {...profile().character, level, experience: 90},
      ownedItemIds: EQUIPMENT_CATALOG.map(i => i.id), equippedSlots: 3,
      skills: refSkill.planAdventureUnlocks({...profile().character, level}, [], timestamp)}));
    const facts = input.completions.map(c => ({questId: c.questId, questType: c.recordedQuestType, category: c.recordedCategory, periodKey: c.recordedPeriodKey}));
    const grants = ref.planMilestoneUnlocks({facts, level, lifetimeGoldEarned: input.player.lifetimeGoldEarned,
      pointsSpent: ref.pointsSpent(input.character.stats), skillsUnlocked: input.skills.length,
      ownedItemIds: ref.ownedCatalogItemIds(input.ownedItemIds), equippedSlots: input.equippedSlots, today: input.now}, [], scope);
    const paid = ref.applyAchievementRewards(input.player, input.character, grants, input.unlockedAt);
    const createdSkills = refSkill.planAdventureUnlocks(paid.character, input.skills, timestamp);
    const expected = {...paid, grants, unlocks: grants.map(g => ({playerId: 'p', achievementId: g.achievementId,
      milestoneId: g.milestoneId, unlockedAt: timestamp, goldAwarded: g.gold, experienceAwarded: g.experience})),
      skills: [...input.skills, ...createdSkills], createdSkills, newSkillIds: createdSkills.map(s => s.skillId),
      streak: scope === 'quest' ? {playerId: 'p', dailyStreak: ref.activeDailyStreak(facts, input.now),
        dailyLastPeriod: ref.latestDailyPeriod(facts), weeklyStreak: ref.activeWeeklyStreak(facts, input.now), weeklyLastPeriod: ref.latestWeeklyPeriod(facts)} : null};
    assert.deepEqual(planAchievementSettlement(input), expected);
  }
});
