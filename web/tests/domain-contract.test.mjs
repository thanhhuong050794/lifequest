import assert from 'node:assert/strict';
import test from 'node:test';
import {readdir, readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import * as schemas from '../js/domain/schemas.js';
import {DomainError} from '../js/domain/errors.js';
import {planAdventureSkillSync} from '../js/domain/services/planAdventureSkillSync.js';
import {planAchievementSettlement, equippedSlotsFrom} from '../js/domain/services/planAchievementSettlement.js';
import {resolveQuestCompletion} from '../js/domain/services/questService.js';
import {questRewardNotice} from '../js/domain/services/rewardNotice.js';
import {ACHIEVEMENTS} from '../js/domain/catalog/achievements.js';
import {SKILLS} from '../js/domain/catalog/skills.js';
import {EQUIPMENT_CATALOG} from '../js/domain/catalog/items.js';
import {SYSTEM_QUEST_TEMPLATES} from '../js/domain/catalog/systemQuests/index.js';
import {profile, inventory, quest, completion, settlement, timestamp, freezeDeep} from './fixtures.mjs';

test('all browser domain/lib modules load using only relative .js imports', async () => {
  let count = 0;
  async function inspect(dir) {
    for (const entry of await readdir(dir, {withFileTypes: true})) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
      if (entry.isDirectory()) await inspect(url);
      else if (entry.name.endsWith('.js')) {
        const source = await readFile(url, 'utf8');
        for (const [, spec] of source.matchAll(/^\s*(?:import|export)\b[^;]*?\bfrom\s+['"]([^'"]+)['"]/gm)) {
          assert.match(spec, /^\.{1,2}\/.*\.js$/, fileURLToPath(url));
        }
        assert.doesNotMatch(source, /\b(?:window|document|localStorage|firebase|Math\.random)\s*[.(]/);
        await import(url);
        count++;
      }
    }
  }
  await inspect(new URL('../js/domain/', import.meta.url));
  await inspect(new URL('../js/lib/', import.meta.url));
  assert.ok(count >= 30);
});

test('adventure sync returns only missing rows, in catalog order, without spending points', () => {
  const {character} = profile();
  character.level = 10;
  const input = freezeDeep({character, skills: []});
  const synced = planAdventureSkillSync(input.character, input.skills, timestamp);
  assert.equal(synced.createdSkills.length, 3);
  assert.deepEqual(synced.newSkillIds, SKILLS.filter(s => s.classId === 'warrior' && s.category === 'adventure').map(s => s.id));
  assert.equal(character.unspentSkillPoints, 0);
  const repeated = planAdventureSkillSync(character, synced.skills, timestamp);
  assert.deepEqual(repeated.createdSkills, []);
  assert.deepEqual(repeated.newSkillIds, []);
  assert.deepEqual(repeated.skills, synced.skills);
  const missingMiddle = planAdventureSkillSync(character, [synced.skills[0], synced.skills[2]], timestamp);
  assert.deepEqual(missingMiddle.createdSkills, [synced.skills[1]]);
  assert.deepEqual(planAdventureSkillSync({...character, classId: 'rogue'}, [], timestamp).newSkillIds, []);
});

test('settlement evaluates once before rewards and adventure unlocks', () => {
  const draft = settlement();
  draft.character.level = 4;
  draft.character.experience = 790;
  const input = freezeDeep(draft);
  const before = structuredClone(input);
  const plan = planAchievementSettlement(input);
  assert.deepEqual(plan.grants.map(g => g.id), ['first-steps']);
  assert.equal(plan.character.level, 5);
  assert.equal(plan.character.experience, 10);
  assert.equal(plan.levelsGained, 1);
  assert.equal(plan.character.unspentStatPoints, 3);
  assert.equal(plan.character.unspentSkillPoints, 2);
  assert.equal(plan.player.gold, 15);
  assert.equal(plan.player.lifetimeGoldEarned, 15);
  assert.equal(plan.createdSkills.length, 2);
  assert.equal(plan.unlocks.length, 1);
  assert.equal(plan.unlocks[0].experienceAwarded, 20);
  assert.equal(plan.unlocks[0].unlockedAt, timestamp);
  assert.deepEqual(input, before);
  assert.deepEqual(planAchievementSettlement(input), plan);
  const next = planAchievementSettlement({...input, player: plan.player, character: plan.character,
    skills: plan.skills, existingUnlocks: plan.unlocks});
  assert.ok(next.grants.some(g => g.id === 'rising'));
  assert.ok(next.grants.some(g => g.id === 'skilled-adventurer-2'));
  assert.ok(!next.grants.some(g => g.id === 'first-steps'));
});

test('quest settlement counts every stored skill category and stored completion facts', () => {
  const draft = settlement();
  draft.skills = SKILLS.filter(s => s.classId === 'warrior' && ['active', 'stat'].includes(s.category)).slice(0, 3)
    .map(s => ({characterId: 'c', skillId: s.id, level: 1, unlockedAt: timestamp}));
  const plan = planAchievementSettlement(freezeDeep(draft));
  assert.deepEqual(plan.grants.filter(g => g.achievementId === 'skilled-adventurer').map(g => g.tier), [1, 2, 3]);
  assert.equal(plan.streak.playerId, 'p');
  const day = completion({recordedQuestType: 'daily', recordedPeriodKey: 'day:2026-11-18'});
  const week = completion({id: 'week', recordedQuestType: 'weekly', recordedPeriodKey: 'week:2026-11-16'});
  const streak = planAchievementSettlement(settlement({completions: [day, {...day, id: 'duplicate-day'}, week]})).streak;
  assert.deepEqual(streak, {playerId: 'p', dailyStreak: 1, dailyLastPeriod: 'day:2026-11-18', weeklyStreak: 1, weeklyLastPeriod: 'week:2026-11-16'});
});

test('settlement scopes preserve collection/equipment/attributes behavior and never regrant', () => {
  for (const [scope, changes] of [
    ['collection', {ownedItemIds: [EQUIPMENT_CATALOG[0].id, EQUIPMENT_CATALOG[0].id, 'unknown']}],
    ['equipment', {equippedSlots: 1}],
    ['attributes', {character: {...profile().character, stats: {...profile().character.stats, strength: 10}}}],
  ]) {
    const input = freezeDeep(settlement({...changes, scope}));
    const plan = planAchievementSettlement(input);
    assert.ok(plan.grants.length > 0, scope);
    // Compare to the catalog requirement, rather than relying on display names.
    const allowed = {collection: 'items_owned', equipment: 'slots_equipped', attributes: 'points_spent'}[scope];
    assert.ok(plan.grants.every(g => ACHIEVEMENTS.find(a => a.id === g.achievementId).milestones.find(m => m.id === g.id).requirement.type === allowed));
    assert.equal(plan.streak, null);
    const again = planAchievementSettlement({...input, existingUnlocks: plan.unlocks});
    assert.deepEqual(again.grants, [], scope);
    assert.deepEqual(again.unlocks, []);
  }
  assert.equal(equippedSlotsFrom(inventory().equipment), 0);
  assert.equal(equippedSlotsFrom({weaponItemId: 'x', armorItemId: null, accessoryItemId: 'y'}), 2);
});

test('quest reward and achievement level gains combine without recalculating completion', () => {
  const initial = profile();
  initial.character.experience = 30;
  const result = resolveQuestCompletion({...initial, quest: quest(), completionId: 'done', completedAt: timestamp,
    unlockedAchievementIds: [], questsCompletedBefore: 0});
  const plan = planAchievementSettlement(settlement({...result, completions: [result.completion]}));
  const notice = questRewardNotice(result, plan.grants, plan.levelsGained, plan.character.level);
  assert.equal(notice.level, 2);
  assert.equal(notice.levelsGained, 1);
  assert.equal(notice.pointsEarned, 3);
  assert.equal(notice.completion, result.completion);
  assert.equal(notice.completion.experienceAwarded, 60);
});

test('native parsers clone/strip unknown fields and retain legacy classes', () => {
  const input = {...profile().character, classId: 'cleric', extra: 'strip'};
  input.stats.extra = 5;
  const parsed = schemas.parseCharacter(freezeDeep(input));
  assert.equal(parsed.classId, 'cleric');
  assert.ok(!('extra' in parsed));
  assert.ok(!('extra' in parsed.stats));
  assert.notEqual(parsed, input);
  assert.notEqual(parsed.stats, input.stats);
  assert.equal(schemas.parseCharacter({...input, classId: null}).classId, null);
  assert.throws(() => schemas.parseCharacter({...input, classId: 'paladin'}), schemas.ValidationError);
});

test('boundary numbers/required/nullables do not coerce or silently default', () => {
  const {player} = profile();
  for (const gold of [-1, 0.5, Infinity, NaN, '5', null, undefined]) {
    assert.equal(schemas.playerSchema.safeParse({...player, gold}).success, false);
  }
  assert.equal(schemas.playerSchema.safeParse({...player, gold: 0}).success, true);
  assert.equal(schemas.questSchema.safeParse({...quest(), templateId: undefined}).success, false);
  assert.equal(schemas.questSchema.safeParse({...quest(), templateId: null}).success, true);
  assert.equal(schemas.inventoryEntrySchema.safeParse({id: 'i', playerId: 'p', itemId: 'x', quantity: 0, acquiredAt: timestamp}).success, false);
  for (const value of [null, [], 'row']) assert.equal(schemas.playerSchema.safeParse(value).success, false);
});

test('timestamps normalize offsets and validate the real calendar', () => {
  const {player} = profile();
  assert.equal(schemas.parsePlayer({...player, createdAt: '2026-11-18T10:00:00+07:00'}).createdAt, timestamp);
  for (const createdAt of ['2026-02-30T03:00:00Z', '2025-02-29T03:00:00Z', '2026-13-01T00:00:00Z', '2026-11-18T24:00:00Z', '2026-11-18', '2026-11-18T03:00:00']) {
    assert.equal(schemas.playerSchema.safeParse({...player, createdAt}).success, false, createdAt);
  }
  assert.equal(schemas.playerSchema.safeParse({...player, createdAt: '2024-02-29T00:00:00Z'}).success, true);
  assert.equal(schemas.questSchema.safeParse({...quest(), dueOn: '2026-02-29'}).success, false);
  assert.equal(schemas.questSchema.safeParse({...quest(), dueOn: '2024-02-29'}).success, true);
});

test('completion boundary enforces both reward conservation checks with paths', () => {
  const row = completion({baseExperience: 60, bonusExperience: 6, bonusLines: [{skillId: 'trail', experience: 6}], experienceAwarded: 66});
  assert.deepEqual(schemas.parseQuestCompletion(row), row);
  const invalid = schemas.questCompletionSchema.safeParse({...row, bonusExperience: 8});
  assert.equal(invalid.success, false);
  assert.deepEqual(invalid.error.issues.map(i => i.path), [['experienceAwarded'], ['bonusExperience']]);
  assert.equal(invalid.error.kind, 'validation');
  assert.equal(invalid.error.code, 'validation_failed');
  assert.throws(() => schemas.parseQuestCompletion({...row, bonusLines: [{skillId: '', experience: -1}]}), schemas.ValidationError);
});

test('catalog validation covers each existing requirement and retains service-owned limits', () => {
  for (const achievement of ACHIEVEMENTS) assert.deepEqual(schemas.parseAchievement(achievement), achievement);
  for (const skill of SKILLS) assert.deepEqual(schemas.parseSkill(skill), skill);
  for (const template of SYSTEM_QUEST_TEMPLATES) assert.deepEqual(schemas.systemQuestTemplateSchema.parse(template), template);
  for (const value of [{type: 'constructor', count: 1}, {type: 'quests_completed', count: 0}, {type: 'gold_earned', amount: 1.5}]) {
    assert.equal(schemas.milestoneRequirementSchema.safeParse(value).success, false);
  }
  assert.equal(schemas.characterSkillSchema.safeParse({characterId: 'c', skillId: 'trail', level: 9, unlockedAt: timestamp}).success, true);
  assert.equal(schemas.characterClassSchema.safeParse({id: 'warrior', primaryStats: ['strength'], skillId: 'x'}).success, false);
  assert.equal(schemas.equipmentDefinitionSchema.safeParse({...EQUIPMENT_CATALOG[0], price: 0}).success, false);
});

test('domain errors expose the original message as a stable UI code', () => {
  const error = new DomainError('already_complete');
  assert.equal(error.name, 'DomainError');
  assert.equal(error.kind, 'domain');
  assert.equal(error.code, 'already_complete');
  assert.equal(error.message, 'already_complete');
});
