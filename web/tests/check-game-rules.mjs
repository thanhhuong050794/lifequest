// Ported pure assertions from scripts/check-game-rules.ts at dbff4d7.
// SQLite, locale and Zustand checks belong to persistence/UI verification.
import assert from 'node:assert/strict';
import { ACHIEVEMENTS, findMilestone } from "../js/domain/catalog/achievements.js";
import { CAMPAIGN_CHAPTERS, campaignStageCount, findCampaignStage } from "../js/domain/catalog/campaign.js";
import { CHARACTER_CLASSES } from "../js/domain/catalog/classes.js";
import { EQUIPMENT_CATALOG, findCatalogItem } from "../js/domain/catalog/items.js";
import { SIDE_QUEST_TEMPLATES, SYSTEM_QUEST_TEMPLATES } from "../js/domain/catalog/systemQuests/index.js";
import { SKILLS } from "../js/domain/catalog/skills.js";
import { DomainError } from "../js/domain/errors.js";
import { BASE_STAT_VALUE, CAMPAIGN_CHAPTER_STAGE_COUNTS, CLASS_PRIMARY_STAT_BONUS, PASSIVE_EXPERIENCE_RATE, STAT_POINTS_PER_LEVEL, } from "../js/domain/rules.js";
import { advanceCampaignProgress, defaultCampaignProgress, nextPlayableStage, planCampaignRewards, resolveCampaignAction, skillDamage, startCampaignBattle, } from "../js/domain/services/combatService.js";
import { achievementProgress, activeDailyStreak, activeWeeklyStreak, applyAchievementRewards, measureProgress, planMilestoneUnlocks, } from "../js/domain/services/achievementService.js";
import { allocateAttributePoints, buildNewCharacter, reviseCharacterProfileRecord, } from "../js/domain/services/characterService.js";
import { experienceToAdvance, applyExperience } from "../js/domain/services/levelService.js";
import { createQuest, editQuest, mainQuestProgress, planOccurrences, requiredSubquestsOpen, resolveQuestCompletion, canDeleteQuest } from "../js/domain/services/questService.js";
import { passiveExperienceBonus } from "../js/domain/services/passiveService.js";
import { questRewardNotice } from "../js/domain/services/rewardNotice.js";
import { periodKey } from "../js/domain/services/recurrence.js";
import { activityOverview, activitySuggestions, completionDateKey, completionsOnDate, monthCells, rewardTotals, upcomingMilestone, } from "../js/domain/services/activityService.js";
import { acceptSideQuestRecord, assignedDailyTemplates, assignedWeeklyTemplates, isQuestOpenToClass, planSystemQuestChanges, storyBoard, } from "../js/domain/services/systemQuestService.js";
import { rewardForDifficulty } from "../js/domain/services/rewardService.js";
import { adventureBonus, canRaiseSkill, planAdventureUnlocks, raiseSkillRank, skillsForClass, skillsForClassCategory, } from "../js/domain/services/skillService.js";
import { equipItemRecord, purchaseItemRecord, unequipItemRecord } from "../js/domain/services/equipmentService.js";
import { attributeBreakdown, classStatBonus, createBaseStats, equippedItems, getEffectiveStats } from "../js/domain/services/statsService.js";
import { CHARACTER_CLASS_IDS, ITEM_RARITIES, QUEST_CATEGORIES, STAT_KEYS } from "../js/domain/types.js";
const timestamp = '2026-11-18T03:00:00.000Z';
function player(overrides = {}) {
    return {
        id: 'player-1',
        displayName: 'Adventurer',
        gold: 0,
        lifetimeGoldEarned: 0,
        onboardingCompleted: true,
        createdAt: timestamp,
        updatedAt: timestamp,
        ...overrides,
    };
}
function character(overrides = {}) {
    return {
        id: 'character-1',
        playerId: 'player-1',
        name: 'Adventurer',
        classId: null,
        avatarId: null,
        level: 1,
        experience: 0,
        unspentStatPoints: 0,
        unspentSkillPoints: 0,
        stats: createBaseStats(),
        createdAt: timestamp,
        updatedAt: timestamp,
        ...overrides,
    };
}
function emptyGear(playerId = 'player-1') {
    return {
        playerId,
        entries: [],
        equipment: {
            playerId,
            weaponItemId: null,
            armorItemId: null,
            accessoryItemId: null,
        },
    };
}
function factFrom(result) {
    return {
        questId: result.completion.questId,
        questType: result.completion.recordedQuestType,
        category: result.completion.recordedCategory,
        periodKey: result.completion.recordedPeriodKey,
    };
}
function progressState(facts, overrides = {}) {
    return {
        facts,
        level: 1,
        lifetimeGoldEarned: overrides.lifetimeGoldEarned ?? facts.length * 25,
        pointsSpent: 0,
        skillsUnlocked: 0,
        ownedItemIds: [],
        equippedSlots: 0,
        today: new Date(2026, 10, 18),
        ...overrides,
    };
}
function activeQuest(overrides = {}) {
    return createQuest({
        id: 'quest-1',
        title: 'Morning walk',
        description: 'Walk for twenty minutes.',
        category: 'fitness',
        difficulty: 'normal',
        createdAt: timestamp,
        ...overrides,
    });
}
assert.equal(experienceToAdvance(1), 100);
assert.equal(experienceToAdvance(2), 283);
assert.equal(experienceToAdvance(3), 520);
assert.equal(experienceToAdvance(4), 800);
assert.equal(experienceToAdvance(5), 1118);
const oneLevel = applyExperience(character(), 100);
assert.deepEqual(oneLevel, {
    level: 2,
    experience: 0,
    unspentStatPoints: 3,
    unspentSkillPoints: 2,
    levelsGained: 1,
});
assert.equal(applyExperience(character(), 383).unspentSkillPoints, 4);
const almost = applyExperience(character(), 99);
assert.equal(almost.level, 1);
assert.equal(almost.experience, 99);
assert.equal(almost.levelsGained, 0);
const twoLevels = applyExperience(character(), 383);
assert.equal(twoLevels.level, 3);
assert.equal(twoLevels.experience, 0);
assert.equal(twoLevels.levelsGained, 2);
assert.equal(twoLevels.unspentStatPoints, 6);
assert.equal(STAT_POINTS_PER_LEVEL, 3);
const overflow = applyExperience(character(), 150);
assert.equal(overflow.level, 2);
assert.equal(overflow.experience, 50);
assert.equal(overflow.levelsGained, 1);
assert.equal(overflow.unspentStatPoints, 3);
const several = applyExperience(character(), 400);
assert.equal(several.level, 3);
assert.equal(several.experience, 17);
assert.equal(several.levelsGained, 2);
assert.equal(several.unspentStatPoints, 6);
const threeLevels = applyExperience(character(), 903);
assert.equal(threeLevels.level, 4);
assert.equal(threeLevels.experience, 0);
assert.equal(threeLevels.levelsGained, 3);
assert.equal(threeLevels.unspentStatPoints, 9);
const keptBalance = applyExperience(character({ level: 5, unspentStatPoints: 2 }), 1118);
assert.equal(keptBalance.level, 6);
assert.equal(keptBalance.experience, 0);
assert.equal(keptBalance.levelsGained, 1);
assert.equal(keptBalance.unspentStatPoints, 5);
const heldProgress = applyExperience(character({
    level: oneLevel.level,
    experience: oneLevel.experience,
    unspentStatPoints: oneLevel.unspentStatPoints,
}), 0);
assert.equal(heldProgress.levelsGained, 0);
assert.equal(heldProgress.unspentStatPoints, 3);
assert.throws(() => applyExperience(character(), -1), DomainError);
assert.throws(() => experienceToAdvance(0), DomainError);
assert.deepEqual(rewardForDifficulty('normal'), {
    experience: 60,
    gold: 25,
    itemIds: [],
});
assert.deepEqual(rewardForDifficulty('legendary'), {
    experience: 360,
    gold: 200,
    itemIds: [],
});
const quest = activeQuest();
assert.equal(quest.experienceReward, 60);
assert.equal(quest.goldReward, 25);
assert.equal(quest.status, 'active');
assert.throws(() => createQuest({ ...quest, title: '   ' }), DomainError);
const completed = resolveQuestCompletion({
    quest,
    player: player(),
    character: character(),
    completionId: 'completion-1',
    completedAt: '2026-11-18T04:00:00.000Z',
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
});
assert.equal(completed.quest.status, 'completed');
assert.equal(completed.player.gold, 25);
assert.equal(completed.player.lifetimeGoldEarned, 25);
assert.equal(completed.character.level, 1);
assert.equal(completed.character.experience, 60);
assert.equal(completed.levelsGained, 0);
assert.deepEqual(planMilestoneUnlocks(progressState([factFrom(completed)]), []).map((grant) => grant.id), ['first-steps']);
assert.equal(quest.status, 'active');
assert.throws(() => resolveQuestCompletion({
    quest: completed.quest,
    player: completed.player,
    character: completed.character,
    completionId: 'completion-2',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 1,
}), DomainError);
const alreadyKnown = resolveQuestCompletion({
    quest: activeQuest({ id: 'quest-2', difficulty: 'trivial' }),
    player: player(),
    character: character(),
    completionId: 'completion-3',
    completedAt: timestamp,
    unlockedAchievementIds: ['first-steps'],
    questsCompletedBefore: 1,
});
assert.deepEqual(planMilestoneUnlocks(progressState([factFrom(alreadyKnown)]), ['first-steps']), []);
const legendary = resolveQuestCompletion({
    quest: activeQuest({ id: 'quest-3', difficulty: 'legendary' }),
    player: player(),
    character: character(),
    completionId: 'completion-4',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
});
assert.equal(legendary.character.level, 2);
assert.equal(legendary.character.experience, 260);
assert.equal(legendary.character.unspentStatPoints, 3);
assert.equal(legendary.player.gold, 200);
const legendaryProgress = applyExperience(character(), 360);
assert.equal(legendary.character.level, legendaryProgress.level);
assert.equal(legendary.character.experience, legendaryProgress.experience);
assert.equal(legendary.character.unspentStatPoints, legendaryProgress.unspentStatPoints);
const afterLegendary = resolveQuestCompletion({
    quest: activeQuest({ id: 'quest-4', difficulty: 'trivial' }),
    player: legendary.player,
    character: legendary.character,
    completionId: 'completion-5',
    completedAt: timestamp,
    unlockedAchievementIds: ['first-steps'],
    questsCompletedBefore: 1,
});
assert.equal(afterLegendary.levelsGained, 0);
assert.equal(afterLegendary.character.level, 2);
assert.equal(afterLegendary.character.experience, 275);
assert.equal(afterLegendary.character.unspentStatPoints, 3);
const burst = resolveQuestCompletion({
    quest: activeQuest({ id: 'quest-burst', difficulty: 'legendary' }),
    player: player(),
    character: character({ experience: 23 }),
    completionId: 'completion-6',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
});
assert.equal(burst.levelsGained, 2);
assert.equal(burst.character.level, 3);
assert.equal(burst.character.experience, 0);
assert.equal(burst.character.unspentStatPoints, 6);
const risen = planMilestoneUnlocks(progressState(Array.from({ length: 10 }, (_, index) => ({
    questId: `risen-${index}`,
    questType: 'side',
    category: 'home',
    periodKey: null,
})), { level: 10, lifetimeGoldEarned: 100 }), []);
assert.deepEqual(risen.map((grant) => grant.id), ['first-steps', 'seasoned', 'quest-veteran-10', 'rising', 'proven', 'coinpurse']);
const hero = character({ classId: 'warrior' });
const blade = {
    id: 'item-1',
    name: 'Practice blade',
    description: '',
    rarity: 'common',
    slot: 'weapon',
    statBonuses: { strength: 0, vitality: 0, intelligence: 0, agility: 2, wisdom: 0 },
    goldValue: 10,
};
const effective = getEffectiveStats(hero, [blade]);
assert.equal(effective.strength, 8);
assert.equal(effective.vitality, 8);
assert.equal(effective.agility, 7);
assert.equal(hero.stats.strength, 5);
assert.equal(hero.stats.vitality, 5);
for (const classId of CHARACTER_CLASS_IDS) {
    const sample = character({ classId });
    const totals = getEffectiveStats(sample, []);
    for (const stat of STAT_KEYS) {
        const bonus = classStatBonus(classId, stat);
        assert.equal(bonus, sample.classId && CHARACTER_CLASSES.find((entry) => entry.id === classId)?.primaryStats.includes(stat) ? CLASS_PRIMARY_STAT_BONUS : 0);
        assert.equal(totals[stat], BASE_STAT_VALUE + bonus);
        const grown = allocateAttributePoints(character({ classId, unspentStatPoints: 1 }), { [stat]: 1 }, timestamp);
        assert.equal(grown.stats[stat], BASE_STAT_VALUE + 1);
        assert.equal(grown.classId, classId);
        assert.equal(grown.unspentStatPoints, 0);
    }
}
const onePoint = allocateAttributePoints(character({ unspentStatPoints: 2 }), { agility: 1 }, timestamp);
assert.equal(onePoint.stats.agility, 6);
assert.equal(onePoint.unspentStatPoints, 1);
assert.equal(onePoint.level, 1);
const leveledAfterSpend = applyExperience(character({ unspentStatPoints: onePoint.unspentStatPoints, stats: onePoint.stats }), 100);
assert.equal(leveledAfterSpend.levelsGained, 1);
assert.equal(leveledAfterSpend.unspentStatPoints, 4);
const severalPoints = allocateAttributePoints(character({ unspentStatPoints: 3 }), { strength: 1, intelligence: 2 }, timestamp);
assert.equal(severalPoints.stats.strength, 6);
assert.equal(severalPoints.stats.intelligence, 7);
assert.equal(severalPoints.unspentStatPoints, 0);
assert.throws(() => allocateAttributePoints(character({ unspentStatPoints: 1 }), { strength: 2 }, timestamp), (error) => error instanceof DomainError && error.message === 'points_short');
assert.throws(() => allocateAttributePoints(character({ unspentStatPoints: 3 }), { strength: -1 }, timestamp), (error) => error instanceof DomainError && error.message === 'allocation_invalid');
assert.throws(() => allocateAttributePoints(character({ unspentStatPoints: 3 }), { vitality: 1.5 }, timestamp), (error) => error instanceof DomainError && error.message === 'allocation_invalid');
assert.throws(() => allocateAttributePoints(character({ unspentStatPoints: 3 }), {}, timestamp), (error) => error instanceof DomainError && error.message === 'allocation_invalid');
const renamed = reviseCharacterProfileRecord(player({ gold: 12 }), character({ classId: 'ranger', avatarId: 'wolf', name: 'Adventurer', unspentStatPoints: 2 }), { name: 'Hà My', avatarId: 'raven' }, timestamp);
assert.equal(renamed.character.name, 'Hà My');
assert.equal(renamed.player.displayName, 'Hà My');
assert.equal(renamed.character.avatarId, 'raven');
assert.equal(renamed.character.classId, 'ranger');
assert.equal(renamed.player.gold, 12);
assert.equal(renamed.character.unspentStatPoints, 2);
assert.throws(() => reviseCharacterProfileRecord(player(), character(), { name: 'A' }, timestamp), (error) => error instanceof DomainError && error.message === 'too_short');
assert.throws(() => reviseCharacterProfileRecord(player(), character(), { avatarId: 'nope' }, timestamp), (error) => error instanceof DomainError && error.message === 'avatarRequired');
assert.equal(CHARACTER_CLASSES.length, 4);
assert.equal(SKILLS.length, 68);
assert.equal(canRaiseSkill(character({ classId: 'warrior', unspentSkillPoints: 1 }), [], 'warrior_core'), true);
assert.equal(canRaiseSkill(character({ classId: 'warrior', unspentSkillPoints: 1 }), [], 'discipline'), false);
assert.equal(canRaiseSkill(character({ classId: 'warrior', unspentSkillPoints: 1 }), [], 'insight'), false);
assert.equal(canRaiseSkill(character({ classId: 'warrior', unspentSkillPoints: 1 }), [{ characterId: 'character-1', skillId: 'warrior_core', level: 1, unlockedAt: timestamp }], 'discipline'), true);
const main = createQuest({
    id: 'main-1',
    title: 'Learn the craft',
    description: '',
    category: 'learning',
    difficulty: 'normal',
    questType: 'main',
    createdAt: timestamp,
});
const chapter = createQuest({
    id: 'side-1',
    title: 'Read a chapter',
    description: '',
    category: 'learning',
    difficulty: 'easy',
    questType: 'side',
    parentQuestId: main.id,
    required: true,
    quests: [main],
    createdAt: timestamp,
});
const optional = createQuest({
    id: 'side-2',
    title: 'Extra notes',
    description: '',
    category: 'learning',
    difficulty: 'trivial',
    questType: 'side',
    parentQuestId: main.id,
    required: false,
    quests: [main],
    createdAt: timestamp,
});
assert.equal(chapter.required, true);
assert.equal(chapter.experienceReward, 30);
assert.throws(() => createQuest({
    id: 'bad-main',
    title: 'Nested',
    description: '',
    category: 'learning',
    difficulty: 'normal',
    questType: 'main',
    parentQuestId: main.id,
    quests: [main],
    createdAt: timestamp,
}), (error) => error instanceof DomainError && error.message === 'nested_main');
assert.throws(() => createQuest({
    id: 'bad-date',
    title: 'Dated',
    description: '',
    category: 'work',
    difficulty: 'easy',
    dueOn: '2026-02-31',
    createdAt: timestamp,
}), (error) => error instanceof DomainError && error.message === 'due_invalid');
assert.equal(requiredSubquestsOpen(main, [main, chapter, optional]), true);
assert.throws(() => resolveQuestCompletion({
    quest: main,
    player: player(),
    character: character(),
    completionId: 'main-blocked',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
    quests: [main, chapter, optional],
}), (error) => error instanceof DomainError && error.message === 'required_open');
const chapterDone = resolveQuestCompletion({
    quest: chapter,
    player: player(),
    character: character(),
    completionId: 'chapter-done',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
    quests: [main, chapter],
});
assert.equal(chapterDone.quest.status, 'completed');
assert.equal(main.status, 'active');
assert.equal(mainQuestProgress(main, [main, chapterDone.quest, optional]).ratio, 1);
const mainDone = resolveQuestCompletion({
    quest: main,
    player: player(),
    character: character(),
    completionId: 'main-done',
    completedAt: timestamp,
    unlockedAchievementIds: ['first-steps'],
    questsCompletedBefore: 1,
    quests: [main, chapterDone.quest, optional],
});
assert.equal(mainDone.player.gold, 25);
assert.throws(() => resolveQuestCompletion({
    quest: mainDone.quest,
    player: mainDone.player,
    character: mainDone.character,
    completionId: 'main-again',
    completedAt: timestamp,
    unlockedAchievementIds: ['first-steps'],
    questsCompletedBefore: 2,
    quests: [mainDone.quest],
}));
const daily = createQuest({
    id: 'daily-1',
    title: 'Morning walk',
    description: '',
    category: 'fitness',
    difficulty: 'normal',
    questType: 'daily',
    createdAt: timestamp,
});
const wednesday = new Date(2026, 10, 18);
const sunday = new Date(2026, 10, 22);
const nextMonday = new Date(2026, 10, 23);
assert.equal(periodKey('daily', wednesday), 'day:2026-11-18');
assert.equal(periodKey('weekly', wednesday), 'week:2026-11-16');
assert.equal(periodKey('weekly', sunday), 'week:2026-11-16');
assert.equal(periodKey('weekly', nextMonday), 'week:2026-11-23');
const firstPeriod = planOccurrences([daily], [], wednesday, () => 'occ-1');
const samePeriod = planOccurrences([daily], firstPeriod, wednesday, () => 'occ-2');
const nextPeriod = planOccurrences([daily], firstPeriod, new Date(2026, 10, 19), () => 'occ-3');
assert.equal(firstPeriod.length, 1);
assert.equal(firstPeriod[0]?.periodKey, 'day:2026-11-18');
assert.equal(samePeriod.length, 0);
assert.equal(nextPeriod[0]?.periodKey, 'day:2026-11-19');
const dailyDone = resolveQuestCompletion({
    quest: daily,
    player: player(),
    character: character(),
    completionId: 'daily-done',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
    occurrence: firstPeriod[0],
});
assert.equal(dailyDone.quest.status, 'active');
assert.equal(dailyDone.occurrence?.status, 'completed');
assert.equal(dailyDone.player.gold, 25);
assert.throws(() => resolveQuestCompletion({
    quest: daily,
    player: dailyDone.player,
    character: dailyDone.character,
    completionId: 'daily-again',
    completedAt: timestamp,
    unlockedAchievementIds: ['first-steps'],
    questsCompletedBefore: 1,
    occurrence: dailyDone.occurrence,
}));
const revised = editQuest(daily, {
    title: 'Longer walk',
    description: '',
    category: 'fitness',
    difficulty: 'hard',
    questType: 'daily',
    parentQuestId: null,
    dueOn: null,
    required: false,
}, [daily], timestamp, true);
assert.equal(revised.experienceReward, 110);
assert.equal(canDeleteQuest(daily, [daily], 0), true);
assert.equal(canDeleteQuest(daily, [daily], 1), false);
assert.equal(canDeleteQuest(main, [main, chapter], 0), false);
const thursday = new Date(2026, 10, 19);
function applyPlan(quests, plan) {
    const map = new Map(quests.map((quest) => [quest.id, quest]));
    for (const quest of plan.created) {
        map.set(quest.id, quest);
    }
    for (const quest of plan.updated) {
        map.set(quest.id, quest);
    }
    return [...map.values()];
}
let systemId = 0;
const systemIds = () => `system-${systemId++}`;
const firstPlan = planSystemQuestChanges([], wednesday, timestamp, systemIds);
const started = applyPlan([], firstPlan);
const starter = started.find((quest) => quest.templateId === 'story-first-page');
assert.ok(starter);
assert.equal(starter.source, 'system');
assert.equal(started.some((quest) => quest.templateId === 'story-open-road'), false);
assert.equal(started.filter((quest) => quest.templateId === 'story-first-walk' && quest.required).length, 1);
assert.equal(started.filter((quest) => quest.templateId === 'story-first-reason').length, 0);
assert.equal(started.filter((quest) => quest.templateId === 'story-first-corner' && !quest.required).length, 1);
const opening = storyBoard(started);
assert.equal(opening.chapters.length, 3);
assert.equal(opening.chapters[0]?.state, 'available');
assert.equal(opening.chapters[1]?.state, 'locked');
assert.equal(opening.chapters[2]?.state, 'locked');
assert.equal(opening.recommendedTemplateId, 'story-first-walk');
assert.equal(opening.chapters[0]?.objectives.find((item) => item.templateId === 'story-first-learn')?.state, 'locked');
assert.equal(opening.chapters[0]?.objectives.find((item) => item.templateId === 'story-first-corner')?.state, 'available');
const todayDailies = started.filter((quest) => quest.questType === 'daily' && quest.assignedPeriod === periodKey('daily', wednesday) && !quest.archivedAt);
const todayWeeklies = started.filter((quest) => quest.questType === 'weekly' && quest.assignedPeriod === periodKey('weekly', wednesday) && !quest.archivedAt);
assert.equal(todayDailies.length, 3);
assert.equal(todayWeeklies.length, 3);
assert.equal(assignedDailyTemplates(wednesday).length, 3);
assert.equal(assignedWeeklyTemplates(wednesday).length, 3);
for (const quest of firstPlan.created) {
    const reward = rewardForDifficulty(quest.difficulty);
    assert.equal(quest.experienceReward, reward.experience);
    assert.equal(quest.goldReward, reward.gold);
}
const reloaded = planSystemQuestChanges(started, wednesday, timestamp, systemIds);
assert.equal(reloaded.created.length, 0);
assert.equal(reloaded.updated.length, 0);
assert.deepEqual(assignedDailyTemplates(wednesday).map((template) => template.id), assignedDailyTemplates(wednesday).map((template) => template.id));
const nextDay = applyPlan(started, planSystemQuestChanges(started, thursday, timestamp, systemIds));
const thursdayIds = nextDay
    .filter((quest) => quest.questType === 'daily' && quest.assignedPeriod === periodKey('daily', thursday) && !quest.archivedAt)
    .map((quest) => quest.templateId)
    .sort();
assert.equal(thursdayIds.length, 3);
assert.notDeepEqual(thursdayIds, todayDailies.map((quest) => quest.templateId).sort());
assert.deepEqual(assignedWeeklyTemplates(wednesday).map((template) => template.id), assignedWeeklyTemplates(sunday).map((template) => template.id));
assert.notDeepEqual(assignedWeeklyTemplates(wednesday).map((template) => template.id), assignedWeeklyTemplates(nextMonday).map((template) => template.id));
const sameWeek = applyPlan(started, planSystemQuestChanges(started, sunday, timestamp, systemIds));
assert.deepEqual(sameWeek
    .filter((quest) => quest.questType === 'weekly' && !quest.archivedAt)
    .map((quest) => quest.templateId)
    .sort(), todayWeeklies.map((quest) => quest.templateId).sort());
const repeated = planSystemQuestChanges(nextDay, thursday, timestamp, systemIds);
assert.equal(repeated.created.length, 0);
assert.equal(repeated.updated.length, 0);
const custom = createQuest({
    id: 'custom-1',
    title: 'Mine',
    description: 'Kept',
    category: 'learning',
    difficulty: 'normal',
    createdAt: timestamp,
});
assert.equal(custom.source, 'custom');
assert.equal(custom.templateId, null);
const withCustom = applyPlan([{ ...custom, status: 'completed', completedAt: timestamp }], planSystemQuestChanges([{ ...custom, status: 'completed', completedAt: timestamp }], wednesday, timestamp, systemIds));
const kept = withCustom.find((quest) => quest.id === 'custom-1');
assert.equal(kept?.title, 'Mine');
assert.equal(kept?.status, 'completed');
assert.equal(kept?.source, 'custom');
assert.ok(withCustom.some((quest) => quest.source === 'system' && quest.templateId === 'story-first-page'));
const finishedStarter = started.map((quest) => quest.templateId === 'story-first-page' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
const unlocked = planSystemQuestChanges(finishedStarter, wednesday, timestamp, systemIds);
assert.ok(unlocked.created.some((quest) => quest.templateId === 'story-open-road'));
assert.ok(unlocked.created.some((quest) => quest.templateId === 'story-open-hour'));
assert.ok(unlocked.created.some((quest) => quest.templateId === 'story-open-share' && !quest.required));
assert.equal(unlocked.created.some((quest) => quest.templateId === 'story-open-task'), false);
assert.equal(unlocked.created.some((quest) => quest.templateId === 'story-beyond-horizon'), false);
const afterWalk = started.map((quest) => quest.templateId === 'story-first-walk' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
const reasonPlan = planSystemQuestChanges(afterWalk, wednesday, timestamp, systemIds);
assert.deepEqual(reasonPlan.created.map((quest) => quest.templateId), ['story-first-reason']);
const withReason = applyPlan(afterWalk, reasonPlan);
assert.equal(withReason.filter((quest) => quest.templateId === 'story-first-walk').length, 1);
assert.equal(withReason.filter((quest) => quest.templateId === 'story-first-reason').length, 1);
const again = planSystemQuestChanges(withReason, wednesday, timestamp, systemIds);
assert.equal(again.created.length, 0);
const firstChapter = withReason.find((quest) => quest.templateId === 'story-first-page');
assert.ok(firstChapter);
assert.equal(requiredSubquestsOpen(firstChapter, withReason), true);
const requiredDone = withReason.map((quest) => quest.templateId === 'story-first-reason' || quest.templateId === 'story-first-learn'
    ? { ...quest, status: 'completed', completedAt: timestamp }
    : quest);
const learned = applyPlan(requiredDone, planSystemQuestChanges(requiredDone.map((quest) => quest.templateId === 'story-first-reason' ? { ...quest, status: 'completed', completedAt: timestamp } : quest), wednesday, timestamp, systemIds));
const ready = learned.map((quest) => quest.templateId === 'story-first-learn' || quest.templateId === 'story-first-reason' || quest.templateId === 'story-first-walk'
    ? { ...quest, status: 'completed', completedAt: timestamp }
    : quest);
assert.equal(requiredSubquestsOpen(firstChapter, ready), false);
assert.equal(ready.find((quest) => quest.templateId === 'story-first-corner')?.status, 'active');
const closed = ready.map((quest) => quest.templateId === 'story-first-page' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
const second = applyPlan(closed, planSystemQuestChanges(closed, wednesday, timestamp, systemIds));
assert.equal(second.filter((quest) => quest.templateId === 'story-open-road').length, 1);
const road = second.find((quest) => quest.templateId === 'story-open-road');
assert.ok(road);
const hourDone = second.map((quest) => quest.templateId === 'story-open-hour' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
assert.equal(requiredSubquestsOpen(road, hourDone), true);
const taskOpened = applyPlan(hourDone, planSystemQuestChanges(hourDone, wednesday, timestamp, systemIds));
assert.equal(taskOpened.filter((quest) => quest.templateId === 'story-open-task').length, 1);
assert.equal(taskOpened.some((quest) => quest.templateId === 'story-open-place'), false);
const taskDone = taskOpened.map((quest) => quest.templateId === 'story-open-task' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
const placeOpened = applyPlan(taskDone, planSystemQuestChanges(taskDone, wednesday, timestamp, systemIds));
assert.equal(placeOpened.filter((quest) => quest.templateId === 'story-open-place').length, 1);
const roadReady = placeOpened.map((quest) => quest.templateId === 'story-open-place' ? { ...quest, status: 'completed', completedAt: timestamp } : quest);
assert.equal(requiredSubquestsOpen(road, roadReady), false);
assert.equal(roadReady.find((quest) => quest.templateId === 'story-open-share')?.status, 'active');
const third = applyPlan(roadReady.map((quest) => quest.templateId === 'story-open-road' ? { ...quest, status: 'completed', completedAt: timestamp } : quest), planSystemQuestChanges(roadReady.map((quest) => quest.templateId === 'story-open-road' ? { ...quest, status: 'completed', completedAt: timestamp } : quest), wednesday, timestamp, systemIds));
assert.equal(third.filter((quest) => quest.templateId === 'story-beyond-horizon').length, 1);
assert.equal(third.filter((quest) => quest.templateId === 'story-horizon-focus').length, 1);
assert.equal(third.filter((quest) => quest.templateId === 'story-horizon-strength').length, 0);
const horizon = third.find((quest) => quest.templateId === 'story-beyond-horizon');
const focus = third.find((quest) => quest.templateId === 'story-horizon-focus');
assert.ok(horizon && focus);
const focusReward = resolveQuestCompletion({
    quest: focus,
    player: player(),
    character: character(),
    completionId: 'focus-once',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 0,
    quests: third,
});
assert.equal(focusReward.completion.experienceAwarded, rewardForDifficulty('easy').experience);
assert.equal(focusReward.completion.goldAwarded, rewardForDifficulty('easy').gold);
assert.equal(focusReward.completion.recordedQuestType, 'side');
assert.throws(() => resolveQuestCompletion({
    quest: focusReward.quest,
    player: focusReward.player,
    character: focusReward.character,
    completionId: 'focus-twice',
    completedAt: timestamp,
    unlockedAchievementIds: [],
    questsCompletedBefore: 1,
    quests: third.map((quest) => (quest.id === focus.id ? focusReward.quest : quest)),
}), (error) => error instanceof DomainError && error.message === 'already_complete');
const seeker = planMilestoneUnlocks(progressState([
    factFrom({
        completion: { questId: horizon.id, recordedQuestType: 'main', recordedCategory: 'mindfulness', recordedPeriodKey: null },
    }),
    factFrom({
        completion: { questId: focus.id, recordedQuestType: 'side', recordedCategory: 'learning', recordedPeriodKey: null },
    }),
]), []).map((grant) => grant.id);
assert.ok(seeker.includes('story-seeker-1'));
assert.equal(seeker.filter((id) => id.startsWith('story-seeker')).length, 1);
const accepted = acceptSideQuestRecord(started, 'side-chapter', 'accepted-1', timestamp);
assert.equal(accepted.status, 'active');
assert.equal(accepted.completedAt, null);
assert.equal(accepted.source, 'system');
assert.equal(accepted.experienceReward, rewardForDifficulty('easy').experience);
assert.equal(accepted.goldReward, rewardForDifficulty('easy').gold);
assert.throws(() => acceptSideQuestRecord([...started, accepted], 'side-chapter', 'accepted-2', timestamp), (error) => error instanceof DomainError && error.message === 'already_accepted');
const completedSide = { ...accepted, status: 'completed', completedAt: timestamp };
assert.throws(() => acceptSideQuestRecord([...started, completedSide], 'side-chapter', 'accepted-3', timestamp), (error) => error instanceof DomainError && error.message === 'already_accepted');
for (const classId of ['warrior', 'mage', 'assassin', 'ranger']) {
    for (const template of SIDE_QUEST_TEMPLATES) {
        assert.equal(isQuestOpenToClass(template, classId), true);
    }
}
assert.equal(acceptSideQuestRecord(started, 'side-chapter', 'mage-side', timestamp).templateId, 'side-chapter');
assert.ok(SIDE_QUEST_TEMPLATES.length >= 10);
function owned(skillId, characterId = 'character-1', level = 1) {
    return { characterId, skillId, level, unlockedAt: timestamp };
}
function skillLevels(...ids) {
    return Object.fromEntries(ids.map((id) => [id, 1]));
}
function checkSkills() {
    assert.equal(PASSIVE_EXPERIENCE_RATE, 0.1);
    assert.equal(CLASS_PRIMARY_STAT_BONUS, 3);
    assert.equal(STAT_POINTS_PER_LEVEL, 3);
    for (const classId of CHARACTER_CLASS_IDS) {
        const classSkills = skillsForClass(classId);
        assert.equal(classSkills.length, 17);
        assert.equal(skillsForClassCategory(classId, 'adventure').length, 3);
        assert.equal(skillsForClassCategory(classId, 'passive').length, 6);
        assert.equal(skillsForClassCategory(classId, 'active').length, 4);
        assert.equal(skillsForClassCategory(classId, 'stat').length, 4);
        const entry = CHARACTER_CLASSES.find((item) => item.id === classId);
        assert.equal(entry?.skillId, `${classId}_core`);
    }
    assert.equal(skillsForClass('rogue').length, 0);
    const created = buildNewCharacter({
        playerId: 'player-1',
        characterId: 'character-1',
        name: 'Adventurer',
        classId: 'warrior',
        avatarId: 'crest',
        createdAt: timestamp,
    });
    assert.equal(created.character.unspentSkillPoints, 0);
    const atOne = character({ classId: 'warrior', level: 1 });
    assert.deepEqual(planAdventureUnlocks(atOne, [], timestamp).map((row) => row.skillId), ['iron_march']);
    const atFive = character({ classId: 'warrior', level: 5 });
    assert.deepEqual(planAdventureUnlocks(atFive, [owned('iron_march')], timestamp).map((row) => row.skillId), ['war_trophy']);
    assert.equal(canRaiseSkill(character({ classId: 'warrior', unspentSkillPoints: 2 }), [], 'iron_march'), false);
    const spender = character({ classId: 'warrior', unspentSkillPoints: 3 });
    const core = raiseSkillRank(spender, [], 'warrior_core', timestamp);
    const unlocked = raiseSkillRank(core.character, core.skills, 'discipline', timestamp);
    assert.equal(unlocked.character.unspentSkillPoints, 1);
    assert.equal(unlocked.skills.some((row) => row.skillId === 'discipline' && row.level === 1), true);
    assert.equal(canRaiseSkill(unlocked.character, unlocked.skills, 'endurance'), true);
    assert.equal(canRaiseSkill(unlocked.character, unlocked.skills, 'unbreakable'), false);
    const ranked = raiseSkillRank(unlocked.character, unlocked.skills, 'discipline', timestamp);
    assert.equal(ranked.skills.find((row) => row.skillId === 'discipline')?.level, 2);
    assert.equal(adventureBonus([owned('iron_march')]).runChanceBonus, 0.02);
    assert.deepEqual(skillsForClassCategory('warrior', 'adventure').map((skill) => skill.requiredLevel), [1, 5, 10]);
    const physical = activeQuest({ category: 'fitness', experienceReward: 60, goldReward: 25 });
    const context = {
        occurrences: [],
        quests: [physical],
        completedAt: new Date(2026, 10, 18),
    };
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: physical,
        skillLevels: skillLevels('discipline'),
        ...context,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: physical,
        skillLevels: skillLevels('discipline', 'discipline'),
        ...context,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: physical,
        skillLevels: skillLevels('discipline', 'endurance'),
        ...context,
    }), 12);
    assert.equal(passiveExperienceBonus({
        baseExperience: 15,
        quest: activeQuest({ category: 'fitness', difficulty: 'trivial', experienceReward: 15 }),
        skillLevels: skillLevels('discipline'),
        ...context,
    }), 2);
    const study = activeQuest({ category: 'learning' });
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: study,
        skillLevels: skillLevels('discipline'),
        occurrences: [],
        quests: [study],
        completedAt: context.completedAt,
    }), 0);
    const customHome = createQuest({
        id: 'custom-home',
        title: 'Tidy the desk',
        description: '',
        category: 'home',
        difficulty: 'normal',
        questType: 'side',
        createdAt: timestamp,
    });
    assert.equal(customHome.category, 'home');
    assert.equal(customHome.experienceReward, 60);
    assert.equal(passiveExperienceBonus({
        baseExperience: customHome.experienceReward,
        quest: customHome,
        skillLevels: skillLevels('discipline', 'insight', 'veil', 'trail', 'endurance', 'pathfinder'),
        occurrences: [],
        quests: [customHome],
        completedAt: context.completedAt,
    }), 0);
    const customFitness = createQuest({
        id: 'custom-fitness',
        title: 'Walk',
        description: '',
        category: 'fitness',
        difficulty: 'normal',
        questType: 'side',
        createdAt: timestamp,
    });
    assert.equal(passiveExperienceBonus({
        baseExperience: customFitness.experienceReward,
        quest: customFitness,
        skillLevels: skillLevels('discipline'),
        occurrences: [],
        quests: [customFitness],
        completedAt: context.completedAt,
    }), 6);
    const warrior = character({ classId: 'warrior' });
    const matched = resolveQuestCompletion({
        quest: physical,
        player: player({ gold: 4 }),
        character: warrior,
        completionId: 'skill-bonus',
        completedAt: '2026-11-18T03:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        skillLevels: skillLevels('discipline'),
    });
    assert.equal(matched.completion.baseExperience, 60);
    assert.equal(matched.completion.bonusExperience, 6);
    assert.deepEqual(matched.completion.bonusLines, [{ skillId: 'discipline', experience: 6 }]);
    assert.equal(matched.completion.experienceAwarded, 66);
    assert.equal(matched.completion.baseExperience + matched.completion.bonusExperience, matched.completion.experienceAwarded);
    assert.equal(matched.completion.goldAwarded, 25);
    assert.equal(physical.experienceReward, 60);
    assert.equal(matched.player.gold, 29);
    assert.equal(matched.character.experience, 66);
    assert.equal(matched.character.unspentStatPoints, 0);
    const plain = resolveQuestCompletion({
        quest: study,
        player: player(),
        character: warrior,
        completionId: 'no-bonus',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        skillLevels: skillLevels('discipline'),
    });
    assert.equal(plain.completion.baseExperience, 60);
    assert.equal(plain.completion.bonusExperience, 0);
    assert.deepEqual(plain.completion.bonusLines, []);
    assert.equal(plain.completion.experienceAwarded, 60);
    assert.equal(plain.character.unspentStatPoints, 0);
    const stacked = resolveQuestCompletion({
        quest: activeQuest({ id: 'stacked-fitness', category: 'fitness' }),
        player: player(),
        character: warrior,
        completionId: 'stacked-bonus',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 1,
        skillLevels: skillLevels('discipline', 'endurance'),
    });
    assert.deepEqual(stacked.completion.bonusLines, [
        { skillId: 'discipline', experience: 6 },
        { skillId: 'endurance', experience: 6 },
    ]);
    assert.equal(stacked.completion.baseExperience, 60);
    assert.equal(stacked.completion.bonusExperience, 12);
    assert.equal(stacked.completion.experienceAwarded, 72);
    assert.equal(stacked.completion.goldAwarded, 25);
    assert.deepEqual(matched.completion.bonusLines, [{ skillId: 'discipline', experience: 6 }]);
    const today = new Date(2026, 10, 18);
    const yesterday = new Date(2026, 10, 17);
    const daily = activeQuest({ id: 'daily-a', questType: 'daily', category: 'home', recurrence: 'daily' });
    const otherDaily = activeQuest({ id: 'daily-b', questType: 'daily', category: 'home', recurrence: 'daily' });
    const yesterdayDone = {
        id: 'occ-y',
        questId: otherDaily.id,
        periodKey: periodKey('daily', yesterday),
        status: 'completed',
        experienceReward: 60,
        goldReward: 25,
        completedAt: timestamp,
        createdAt: timestamp,
    };
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: daily,
        skillLevels: skillLevels('unbreakable'),
        occurrences: [yesterdayDone],
        quests: [daily, otherDaily],
        completedAt: today,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: daily,
        skillLevels: skillLevels('unbreakable'),
        occurrences: [],
        quests: [daily],
        completedAt: today,
    }), 0);
    const todayDone = {
        ...yesterdayDone,
        id: 'occ-t',
        periodKey: periodKey('daily', today),
    };
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: daily,
        skillLevels: skillLevels('silent-momentum'),
        occurrences: [todayDone],
        quests: [daily, otherDaily],
        completedAt: today,
    }), 6);
    const nextDay = {
        id: 'occ-next',
        questId: daily.id,
        periodKey: periodKey('daily', new Date(2026, 10, 19)),
        status: 'active',
        experienceReward: 60,
        goldReward: 25,
        completedAt: null,
        createdAt: timestamp,
    };
    const firstDay = resolveQuestCompletion({
        quest: daily,
        player: player(),
        character: character({ classId: 'assassin' }),
        completionId: 'day-1',
        completedAt: '2026-11-18T08:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        quests: [daily, otherDaily],
        occurrence: todayDone.questId === otherDaily.id
            ? {
                id: 'occ-a',
                questId: daily.id,
                periodKey: periodKey('daily', today),
                status: 'active',
                experienceReward: 60,
                goldReward: 25,
                completedAt: null,
                createdAt: timestamp,
            }
            : todayDone,
        occurrences: [todayDone],
        skillLevels: skillLevels('silent-momentum'),
    });
    const secondDay = resolveQuestCompletion({
        quest: daily,
        player: player(),
        character: character({ classId: 'assassin' }),
        completionId: 'day-2',
        completedAt: '2026-11-19T08:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 1,
        quests: [daily],
        occurrence: nextDay,
        occurrences: [],
        skillLevels: skillLevels('silent-momentum'),
    });
    assert.equal(firstDay.completion.baseExperience, 60);
    assert.equal(firstDay.completion.bonusExperience, 6);
    assert.deepEqual(firstDay.completion.bonusLines, [{ skillId: 'silent-momentum', experience: 6 }]);
    assert.equal(firstDay.completion.experienceAwarded, 66);
    assert.equal(secondDay.completion.baseExperience, 60);
    assert.equal(secondDay.completion.bonusExperience, 0);
    assert.deepEqual(secondDay.completion.bonusLines, []);
    assert.equal(secondDay.completion.experienceAwarded, 60);
    assert.notEqual(firstDay.completion.id, secondDay.completion.id);
    const keptReward = firstDay.completion;
    const editedDaily = editQuest(daily, {
        title: 'Renamed daily',
        description: '',
        category: 'fitness',
        difficulty: 'normal',
        questType: 'daily',
        parentQuestId: null,
        dueOn: null,
        required: false,
    }, [daily, otherDaily], timestamp, true);
    assert.equal(editedDaily.category, 'fitness');
    assert.equal(editedDaily.title, 'Renamed daily');
    assert.equal(keptReward.baseExperience, 60);
    assert.equal(keptReward.bonusExperience, 6);
    assert.equal(keptReward.experienceAwarded, 66);
    assert.deepEqual(keptReward.bonusLines, [{ skillId: 'silent-momentum', experience: 6 }]);
    assert.throws(() => resolveQuestCompletion({
        quest: daily,
        player: player(),
        character: character({ classId: 'assassin' }),
        completionId: 'day-1-again',
        completedAt: '2026-11-18T09:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 1,
        quests: [daily],
        occurrence: { ...firstDay.occurrence, status: 'completed' },
        skillLevels: skillLevels('silent-momentum'),
    }), (error) => error instanceof DomainError && error.message === 'already_complete');
    const hard = activeQuest({ difficulty: 'hard', category: 'home', experienceReward: 110, goldReward: 50 });
    assert.equal(passiveExperienceBonus({
        baseExperience: 110,
        quest: hard,
        skillLevels: skillLevels('perfect-execution'),
        occurrences: [],
        quests: [hard],
        completedAt: today,
    }), 11);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: physical,
        skillLevels: skillLevels('perfect-execution'),
        occurrences: [],
        quests: [physical],
        completedAt: today,
    }), 0);
    const mainQuest = activeQuest({ id: 'main-skill', questType: 'main', category: 'learning' });
    const child = activeQuest({
        id: 'child-skill',
        questType: 'side',
        parentQuestId: mainQuest.id,
        category: 'learning',
        quests: [mainQuest],
    });
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: mainQuest,
        skillLevels: skillLevels('arcane-insight'),
        occurrences: [],
        quests: [mainQuest, child],
        completedAt: today,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: child,
        skillLevels: skillLevels('arcane-insight'),
        occurrences: [],
        quests: [mainQuest, child],
        completedAt: today,
    }), 0);
    const weekly = activeQuest({ id: 'week-skill', questType: 'weekly', category: 'home', recurrence: 'weekly' });
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: weekly,
        skillLevels: skillLevels('pathfinder'),
        occurrences: [],
        quests: [weekly],
        completedAt: today,
    }), 6);
    const outing = activeQuest({ id: 'explore-skill', category: 'exploration' });
    const gathering = activeQuest({ id: 'social-skill', category: 'social' });
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: outing,
        skillLevels: skillLevels('trail'),
        occurrences: [],
        quests: [outing],
        completedAt: today,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: gathering,
        skillLevels: skillLevels('trail'),
        occurrences: [],
        quests: [gathering],
        completedAt: today,
    }), 0);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: gathering,
        skillLevels: skillLevels('adaptability'),
        occurrences: [],
        quests: [gathering],
        completedAt: today,
    }), 6);
    assert.equal(passiveExperienceBonus({
        baseExperience: 60,
        quest: outing,
        skillLevels: skillLevels('discipline', 'insight', 'veil'),
        occurrences: [],
        quests: [outing],
        completedAt: today,
    }), 0);
    const customExplore = createQuest({
        id: 'custom-explore',
        title: 'Visit the old market',
        description: '',
        category: 'exploration',
        difficulty: 'easy',
        questType: 'side',
        createdAt: timestamp,
    });
    assert.equal(customExplore.category, 'exploration');
    assert.equal(customExplore.experienceReward, 30);
    assert.equal(passiveExperienceBonus({
        baseExperience: customExplore.experienceReward,
        quest: customExplore,
        skillLevels: skillLevels('trail'),
        occurrences: [],
        quests: [customExplore],
        completedAt: today,
    }), 3);
    for (const category of QUEST_CATEGORIES) {
        assert.equal(createQuest({
            id: `category-${category}`,
            title: category,
            description: '',
            category,
            difficulty: 'trivial',
            questType: 'side',
            createdAt: timestamp,
        }).category, category);
    }
    assert.equal(SYSTEM_QUEST_TEMPLATES.find((template) => template.id === 'side-explore')?.category, 'exploration');
    assert.equal(SYSTEM_QUEST_TEMPLATES.find((template) => template.id === 'weekly-explore')?.category, 'social');
    assert.throws(() => resolveQuestCompletion({
        quest: { ...physical, archivedAt: timestamp },
        player: player(),
        character: warrior,
        completionId: 'archived-skill',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        skillLevels: skillLevels('discipline'),
    }), (error) => error instanceof DomainError && error.message === 'not_active');
}
checkSkills();
function checkRewardNotices() {
    const quiet = resolveQuestCompletion({
        quest: activeQuest({ id: 'notice-home', category: 'home' }),
        player: player({ gold: 10 }),
        character: character({ classId: 'ranger' }),
        completionId: 'notice-home',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        skillLevels: skillLevels('trail'),
    });
    const quietNotice = questRewardNotice(quiet);
    assert.equal(quietNotice.completion.bonusExperience, 0);
    assert.deepEqual(quietNotice.completion.bonusLines, []);
    assert.equal(quietNotice.completion.baseExperience, 60);
    assert.equal(quietNotice.completion.experienceAwarded, 60);
    assert.equal(quietNotice.levelsGained, 0);
    assert.equal(quietNotice.pointsEarned, 0);
    assert.equal(quiet.player.gold, 35);
    const one = resolveQuestCompletion({
        quest: activeQuest({ id: 'notice-explore', category: 'exploration' }),
        player: player(),
        character: character({ classId: 'ranger' }),
        completionId: 'notice-explore',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 1,
        skillLevels: skillLevels('trail'),
    });
    const oneNotice = questRewardNotice(one);
    assert.deepEqual(oneNotice.completion.bonusLines, [{ skillId: 'trail', experience: 6 }]);
    assert.equal(oneNotice.completion.experienceAwarded, 66);
    assert.equal(oneNotice.completion, one.completion);
    const many = resolveQuestCompletion({
        quest: activeQuest({ id: 'notice-fitness', category: 'fitness' }),
        player: player(),
        character: character({ classId: 'warrior' }),
        completionId: 'notice-fitness',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 2,
        skillLevels: skillLevels('discipline', 'endurance'),
    });
    const manyNotice = questRewardNotice(many);
    assert.equal(manyNotice.completion.bonusLines.length, 2);
    assert.equal(manyNotice.completion.baseExperience + manyNotice.completion.bonusExperience, manyNotice.completion.experienceAwarded);
    assert.equal(manyNotice.completion.experienceAwarded, 72);
    const leveled = resolveQuestCompletion({
        quest: activeQuest({ id: 'notice-level', category: 'home', difficulty: 'normal' }),
        player: player(),
        character: character({ experience: 40 }),
        completionId: 'notice-level',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 3,
    });
    const levelNotice = questRewardNotice(leveled);
    assert.equal(levelNotice.levelsGained, 1);
    assert.equal(levelNotice.level, 2);
    assert.equal(levelNotice.pointsEarned, STAT_POINTS_PER_LEVEL);
    assert.equal(leveled.character.unspentStatPoints, STAT_POINTS_PER_LEVEL);
    assert.equal(levelNotice.completion.experienceAwarded, 60);
    const surged = resolveQuestCompletion({
        quest: activeQuest({ id: 'notice-surge', category: 'home', difficulty: 'legendary' }),
        player: player({ gold: 4 }),
        character: character({ experience: 90 }),
        completionId: 'notice-surge',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 4,
    });
    const surgeNotice = questRewardNotice(surged);
    assert.equal(surgeNotice.levelsGained, 2);
    assert.equal(surgeNotice.level, 3);
    assert.equal(surgeNotice.pointsEarned, STAT_POINTS_PER_LEVEL * 2);
    assert.equal(surged.character.unspentStatPoints, STAT_POINTS_PER_LEVEL * 2);
    assert.equal(surgeNotice.completion.experienceAwarded, 360);
    assert.equal(surgeNotice.completion.goldAwarded, 200);
    const goldBeforeDismiss = surged.player.gold;
    const pointsBeforeDismiss = surged.character.unspentStatPoints;
    assert.equal(surged.player.gold, goldBeforeDismiss);
    assert.equal(surged.character.unspentStatPoints, pointsBeforeDismiss);
    assert.equal(surgeNotice.completion.experienceAwarded, 360);
    assert.throws(() => resolveQuestCompletion({
        quest: { ...surged.quest, status: 'completed' },
        player: surged.player,
        character: surged.character,
        completionId: 'notice-surge-again',
        completedAt: timestamp,
        unlockedAchievementIds: [],
        questsCompletedBefore: 5,
    }), (error) => error instanceof DomainError && error.message === 'already_complete');
    const today = new Date(2026, 10, 18);
    const tomorrow = new Date(2026, 10, 19);
    const daily = activeQuest({ id: 'notice-daily', questType: 'daily', category: 'exploration', recurrence: 'daily' });
    const firstOccurrence = {
        id: 'notice-day-1',
        questId: daily.id,
        periodKey: periodKey('daily', today),
        status: 'active',
        experienceReward: 60,
        goldReward: 25,
        completedAt: null,
        createdAt: timestamp,
    };
    const secondOccurrence = {
        id: 'notice-day-2',
        questId: daily.id,
        periodKey: periodKey('daily', tomorrow),
        status: 'active',
        experienceReward: 30,
        goldReward: 12,
        completedAt: null,
        createdAt: timestamp,
    };
    const firstNotice = questRewardNotice(resolveQuestCompletion({
        quest: daily,
        player: player(),
        character: character({ classId: 'ranger' }),
        completionId: 'notice-day-1-done',
        completedAt: '2026-11-18T08:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 0,
        quests: [daily],
        occurrence: firstOccurrence,
        skillLevels: skillLevels('trail'),
    }));
    const secondNotice = questRewardNotice(resolveQuestCompletion({
        quest: daily,
        player: player(),
        character: character({ classId: 'ranger' }),
        completionId: 'notice-day-2-done',
        completedAt: '2026-11-19T08:00:00.000Z',
        unlockedAchievementIds: [],
        questsCompletedBefore: 1,
        quests: [daily],
        occurrence: secondOccurrence,
        skillLevels: skillLevels(),
    }));
    assert.equal(firstNotice.completion.occurrenceId, 'notice-day-1');
    assert.equal(firstNotice.completion.experienceAwarded, 66);
    assert.equal(secondNotice.completion.occurrenceId, 'notice-day-2');
    assert.equal(secondNotice.completion.baseExperience, 30);
    assert.equal(secondNotice.completion.bonusExperience, 0);
    assert.equal(secondNotice.completion.experienceAwarded, 30);
    assert.notEqual(firstNotice.completion.experienceAwarded, secondNotice.completion.experienceAwarded);
}
checkRewardNotices();
checkEquipment();
function checkEquipment() {
    assert.equal(EQUIPMENT_CATALOG.length, 12);
    assert.equal(EQUIPMENT_CATALOG.filter((item) => item.slot === 'weapon').length, 4);
    assert.equal(EQUIPMENT_CATALOG.filter((item) => item.slot === 'armor').length, 4);
    assert.equal(EQUIPMENT_CATALOG.filter((item) => item.slot === 'accessory').length, 4);
    assert.ok(ITEM_RARITIES.includes('epic'));
    assert.ok(ITEM_RARITIES.includes('legendary'));
    for (const item of EQUIPMENT_CATALOG) {
        const total = STAT_KEYS.reduce((sum, key) => sum + item.statBonuses[key], 0);
        if (item.rarity === 'common') {
            assert.equal(total, 1);
        }
        else if (item.rarity === 'uncommon') {
            assert.equal(total, 2);
        }
        else if (item.rarity === 'rare') {
            assert.ok(total === 3 || total === 4);
        }
        else {
            throw new Error(`unexpected catalog rarity ${item.rarity}`);
        }
        assert.equal(findCatalogItem(item.id), item);
    }
    assert.equal(findCatalogItem('copper-band')?.price, 45);
    assert.equal(findCatalogItem('swift-band')?.price, 110);
    assert.equal(findCatalogItem('heartwood-locket')?.price, 200);
    const ranger = character({
        classId: 'ranger',
        stats: { strength: 6, vitality: 6, intelligence: 8, agility: 5, wisdom: 5 },
        unspentStatPoints: 0,
    });
    const bare = attributeBreakdown(ranger, [], 'agility');
    assert.equal(bare.base, 5);
    assert.equal(bare.grown, 0);
    assert.equal(bare.classBonus, CLASS_PRIMARY_STAT_BONUS);
    assert.equal(bare.equipment, 0);
    assert.equal(bare.effective, 8);
    assert.equal(getEffectiveStats(ranger, []).wisdom, 8);
    assert.equal(ranger.stats.agility, 5);
    const purse = player({ gold: 500, lifetimeGoldEarned: 299 });
    const bowBuy = purchaseItemRecord({
        player: purse,
        inventory: emptyGear(),
        itemId: 'hunting-bow',
        entryId: 'bow',
        purchasedAt: timestamp,
    });
    assert.equal(purse.gold, 500);
    assert.equal(bowBuy.player.gold, 390);
    assert.equal(bowBuy.player.lifetimeGoldEarned, 299);
    assert.equal(bowBuy.entry.quantity, 1);
    assert.equal(bowBuy.inventory.equipment.weaponItemId, null);
    const bowEquipped = equipItemRecord(bowBuy.inventory, 'hunting-bow');
    const oneItem = equippedItems(bowEquipped.inventory, []);
    assert.equal(oneItem.length, 1);
    assert.equal(attributeBreakdown(ranger, oneItem, 'agility').equipment, 2);
    assert.equal(getEffectiveStats(ranger, oneItem).agility, 10);
    assert.equal(ranger.stats.agility, 5);
    assert.equal(ranger.unspentStatPoints, 0);
    let gear = emptyGear();
    let buyer = player({ gold: 500, lifetimeGoldEarned: 299 });
    for (const itemId of ['hunting-bow', 'travel-cloak', 'copper-band']) {
        const bought = purchaseItemRecord({
            player: buyer,
            inventory: gear,
            itemId,
            entryId: itemId,
            purchasedAt: timestamp,
        });
        buyer = bought.player;
        gear = equipItemRecord(bought.inventory, itemId).inventory;
    }
    const several = equippedItems(gear, []);
    assert.equal(several.length, 3);
    const stacked = getEffectiveStats(ranger, several);
    assert.equal(stacked.agility, 10);
    assert.equal(stacked.vitality, 7);
    assert.equal(stacked.wisdom, 9);
    assert.equal(attributeBreakdown(ranger, several, 'wisdom').classBonus, 3);
    assert.equal(attributeBreakdown(ranger, several, 'wisdom').equipment, 1);
    assert.equal(stacked.wisdom, 5 + 0 + 3 + 1);
    const warrior = character({ classId: 'warrior' });
    const bladeBuy = purchaseItemRecord({
        player: player({ gold: 45 }),
        inventory: emptyGear(),
        itemId: 'worn-blade',
        entryId: 'blade',
        purchasedAt: timestamp,
    });
    const bladeOn = equipItemRecord(bladeBuy.inventory, 'worn-blade');
    const bladeStats = equippedItems(bladeOn.inventory, []);
    assert.equal(attributeBreakdown(warrior, bladeStats, 'strength').classBonus, 3);
    assert.equal(attributeBreakdown(warrior, bladeStats, 'strength').equipment, 1);
    assert.equal(getEffectiveStats(warrior, bladeStats).strength, 9);
    assert.equal(warrior.stats.strength, 5);
    assert.equal(warrior.unspentStatPoints, 0);
    const removed = unequipItemRecord(gear, 'weapon');
    assert.equal(removed.itemId, 'hunting-bow');
    assert.equal(removed.inventory.equipment.weaponItemId, null);
    assert.equal(removed.inventory.equipment.armorItemId, 'travel-cloak');
    assert.equal(removed.inventory.entries.some((entry) => entry.itemId === 'hunting-bow'), true);
    assert.equal(getEffectiveStats(ranger, equippedItems(removed.inventory, [])).agility, 8);
    assert.equal(getEffectiveStats(ranger, equippedItems(removed.inventory, [])).vitality, 7);
    assert.equal(ranger.unspentStatPoints, 0);
    assert.deepEqual(ranger.stats, { strength: 6, vitality: 6, intelligence: 8, agility: 5, wisdom: 5 });
    const poor = player({ gold: 10, lifetimeGoldEarned: 299 });
    assert.throws(() => purchaseItemRecord({
        player: poor,
        inventory: emptyGear(),
        itemId: 'copper-band',
        entryId: 'short',
        purchasedAt: timestamp,
    }), (error) => error instanceof DomainError && error.message === 'gold_short');
    assert.equal(poor.gold, 10);
    assert.throws(() => purchaseItemRecord({
        player: bowBuy.player,
        inventory: bowBuy.inventory,
        itemId: 'hunting-bow',
        entryId: 'again',
        purchasedAt: timestamp,
    }), (error) => error instanceof DomainError && error.message === 'already_owned');
    assert.equal(bowBuy.player.gold, 390);
    const bareInventory = emptyGear();
    assert.throws(() => equipItemRecord(bareInventory, 'hunting-bow'), (error) => error instanceof DomainError && error.message === 'not_owned');
    assert.equal(bareInventory.equipment.weaponItemId, null);
    assert.throws(() => equipItemRecord(bowEquipped.inventory, 'hunting-bow', 'armor'), (error) => error instanceof DomainError && error.message === 'slot_mismatch');
    assert.equal(bowEquipped.inventory.equipment.weaponItemId, 'hunting-bow');
    assert.equal(bowEquipped.inventory.equipment.armorItemId, null);
    assert.throws(() => equipItemRecord(bowEquipped.inventory, 'hunting-bow'), (error) => error instanceof DomainError && error.message === 'already_equipped');
    const firstWeapon = purchaseItemRecord({
        player: player({ gold: 200 }),
        inventory: emptyGear(),
        itemId: 'worn-blade',
        entryId: 'first-weapon',
        purchasedAt: timestamp,
    });
    const secondWeapon = purchaseItemRecord({
        player: firstWeapon.player,
        inventory: firstWeapon.inventory,
        itemId: 'hunting-bow',
        entryId: 'second-weapon',
        purchasedAt: timestamp,
    });
    const firstOn = equipItemRecord(secondWeapon.inventory, 'worn-blade');
    const replaced = equipItemRecord(firstOn.inventory, 'hunting-bow');
    assert.equal(replaced.replacedItemId, 'worn-blade');
    assert.equal(replaced.inventory.equipment.weaponItemId, 'hunting-bow');
    assert.equal(replaced.inventory.equipment.armorItemId, null);
    assert.equal(replaced.inventory.entries.filter((entry) => entry.itemId === 'worn-blade' || entry.itemId === 'hunting-bow').length, 2);
    const back = unequipItemRecord(replaced.inventory, 'weapon');
    assert.equal(back.inventory.equipment.weaponItemId, null);
    assert.equal(back.inventory.entries.length, replaced.inventory.entries.length);
    const doubled = {
        ...bowEquipped.inventory,
        equipment: { ...bowEquipped.inventory.equipment, weaponItemId: 'hunting-bow', armorItemId: 'hunting-bow' },
    };
    const once = equippedItems(doubled, [
        {
            id: 'hunting-bow',
            name: 'inflated',
            description: '',
            rarity: 'common',
            slot: 'weapon',
            statBonuses: { strength: 0, vitality: 0, intelligence: 0, agility: 99, wisdom: 0 },
            goldValue: 1,
        },
    ]);
    assert.equal(once.length, 1);
    assert.equal(once[0]?.statBonuses.agility, 2);
}
function checkAchievementRules() {
    const side = (id, category) => ({
        questId: id,
        questType: 'side',
        category,
        periodKey: null,
    });
    const daily = (iso, id = iso) => ({
        questId: id,
        questType: 'daily',
        category: 'health',
        periodKey: `day:${iso}`,
    });
    const weekly = (iso, id = iso) => ({
        questId: id,
        questType: 'weekly',
        category: 'social',
        periodKey: `week:${iso}`,
    });
    const quiet = { lifetimeGoldEarned: 0 };
    const first = planMilestoneUnlocks(progressState([side('one', 'learning')], quiet), []);
    assert.deepEqual(first.map((grant) => grant.id), ['first-steps']);
    assert.equal(measureProgress({ type: 'quests_completed', count: 10 }, progressState([side('one', 'home'), side('two', 'home')], quiet)), 2);
    const burstFacts = Array.from({ length: 10 }, (_, index) => side(`burst-${index}`, 'home'));
    const burst = planMilestoneUnlocks(progressState(burstFacts, quiet), []);
    assert.deepEqual(burst.map((grant) => grant.id), ['first-steps', 'seasoned', 'quest-veteran-10']);
    const secondPass = planMilestoneUnlocks(progressState(burstFacts, quiet), burst.map((grant) => grant.id));
    assert.deepEqual(secondPass, []);
    const learning = Array.from({ length: 5 }, (_, index) => side(`learn-${index}`, 'learning'));
    const learned = planMilestoneUnlocks(progressState(learning, quiet), []);
    assert.ok(learned.some((grant) => grant.id === 'mastery-learning-5'));
    const kept = planMilestoneUnlocks(progressState(learning, quiet), ['mastery-learning-5']);
    assert.equal(kept.some((grant) => grant.id === 'mastery-learning-5'), false);
    assert.equal(measureProgress({ type: 'category_completed', category: 'fitness', count: 5 }, progressState(learning, quiet)), 0);
    assert.equal(first[0]?.gold, 15);
    const historical = { goldAwarded: 1, experienceAwarded: 2 };
    assert.notEqual(historical.goldAwarded, first[0]?.gold);
    assert.equal(historical.experienceAwarded, 2);
    const typed = [
        side('s1', 'fitness'),
        { questId: 'main-1', questType: 'main', category: 'work', periodKey: null },
        daily('2026-11-18', 'd1'),
        weekly('2026-11-16', 'w1'),
        { questId: 'explore-1', questType: 'side', category: 'exploration', periodKey: null },
    ];
    const typedState = progressState(typed, quiet);
    assert.equal(measureProgress({ type: 'quests_completed', count: 1 }, typedState), 5);
    assert.equal(measureProgress({ type: 'quest_type_completed', questType: 'main', count: 1 }, typedState), 1);
    assert.equal(measureProgress({ type: 'quest_type_completed', questType: 'side', count: 1 }, typedState), 2);
    assert.equal(measureProgress({ type: 'quest_type_completed', questType: 'daily', count: 1 }, typedState), 1);
    assert.equal(measureProgress({ type: 'quest_type_completed', questType: 'weekly', count: 1 }, typedState), 1);
    assert.equal(measureProgress({ type: 'category_completed', category: 'fitness', count: 1 }, typedState), 1);
    assert.equal(measureProgress({ type: 'exploration_completed', count: 1 }, typedState), 1);
    assert.equal(measureProgress({ type: 'exploration_distinct', count: 1 }, typedState), 1);
    const repeatedExplore = progressState([typed[4], { ...typed[4], questId: 'explore-1' }, { questId: 'explore-2', questType: 'side', category: 'exploration', periodKey: null }], quiet);
    assert.equal(measureProgress({ type: 'exploration_completed', count: 1 }, repeatedExplore), 3);
    assert.equal(measureProgress({ type: 'exploration_distinct', count: 1 }, repeatedExplore), 2);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, level: 5 }), []).map((grant) => grant.id), ['rising']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, level: 10 }), []).map((grant) => grant.id), ['rising', 'proven']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, pointsSpent: 5 }), []).map((grant) => grant.id), ['attribute-development-5']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, pointsSpent: 0, level: 3 }), []).map((grant) => grant.id), []);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, skillsUnlocked: 1 }), []).map((grant) => grant.id), ['skilled-adventurer-1']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, skillsUnlocked: 2 }), []).map((grant) => grant.id), ['skilled-adventurer-1', 'skilled-adventurer-2']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, skillsUnlocked: 3 }), []).map((grant) => grant.id), ['skilled-adventurer-1', 'skilled-adventurer-2', 'skilled-adventurer-3']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, skillsUnlocked: 3 }), [
        'skilled-adventurer-1',
        'skilled-adventurer-3',
    ]).map((grant) => grant.id), ['skilled-adventurer-2']);
    assert.deepEqual(planMilestoneUnlocks(progressState([], { ...quiet, skillsUnlocked: 12 }), []).map((grant) => grant.id), ['skilled-adventurer-1', 'skilled-adventurer-2', 'skilled-adventurer-3']);
    const skilled = ACHIEVEMENTS.find((entry) => entry.id === 'skilled-adventurer');
    assert.deepEqual(skilled?.milestones.map((tier) => tier.requirement.type === 'skills_unlocked' ? tier.requirement.count : null), [1, 2, 3]);
    assert.equal(findMilestone('skilled-adventurer-6'), null);
    assert.equal(findMilestone('skilled-adventurer-9'), null);
    assert.equal(findMilestone('skilled-adventurer-12'), null);
    const warriorSkills = skillsForClass('warrior').map((row) => row.id);
    assert.ok(skillsForClassCategory('warrior', 'passive').some((row) => row.id === 'discipline'));
    assert.ok(skillsForClassCategory('warrior', 'stat').some((row) => row.id === 'might'));
    assert.equal(warriorSkills.includes('insight'), false);
    const beforeLevel = character({ level: 4, experience: 790 });
    const beforeGrants = planMilestoneUnlocks(progressState([], { ...quiet, level: beforeLevel.level }), []);
    assert.equal(beforeGrants.some((grant) => grant.id === 'rising'), false);
    const leveled = applyAchievementRewards(player(), beforeLevel, [{ id: 'bonus', achievementId: 'bonus', milestoneId: 'bonus', tier: 1, gold: 10, experience: 20 }], timestamp);
    assert.equal(leveled.character.level, 5);
    assert.equal(leveled.levelsGained, 1);
    assert.equal(leveled.player.gold, 10);
    assert.equal(leveled.player.lifetimeGoldEarned, 10);
    assert.equal(beforeLevel.level, 4);
    const streakFacts = [daily('2026-11-16'), daily('2026-11-17'), daily('2026-11-18'), daily('2026-11-18', 'same-day')];
    assert.equal(activeDailyStreak(streakFacts, new Date(2026, 10, 18)), 3);
    assert.equal(activeDailyStreak([daily('2026-11-16'), daily('2026-11-17')], new Date(2026, 10, 18)), 2);
    assert.equal(activeDailyStreak([daily('2026-11-16'), daily('2026-11-17')], new Date(2026, 10, 19)), 0);
    assert.equal(activeDailyStreak([side('walk', 'fitness'), daily('2026-11-18')], new Date(2026, 10, 18)), 1);
    const weeks = [weekly('2026-11-02'), weekly('2026-11-09'), weekly('2026-11-09', 'again')];
    assert.equal(activeWeeklyStreak(weeks, new Date(2026, 10, 11)), 2);
    assert.equal(activeWeeklyStreak([weekly('2026-11-02'), weekly('2026-11-09')], new Date(2026, 10, 23)), 0);
    assert.equal(periodKey('daily', new Date(2026, 10, 18, 23, 30)), 'day:2026-11-18');
    assert.equal(periodKey('daily', new Date(2026, 10, 19, 0, 30)), 'day:2026-11-19');
    assert.equal(periodKey('weekly', new Date(2026, 10, 22, 23, 30)), 'week:2026-11-16');
    assert.equal(periodKey('weekly', new Date(2026, 10, 23, 0, 30)), 'week:2026-11-23');
    assert.deepEqual(planMilestoneUnlocks(progressState(streakFacts, quiet), []).filter((grant) => grant.id.startsWith('daily-streak')).map((grant) => grant.id), ['daily-streak-3']);
    const owned = planMilestoneUnlocks(progressState([], { ...quiet, ownedItemIds: ['worn-blade', 'worn-blade', 'travel-cloak', 'not-real'] }), [], 'collection');
    assert.deepEqual(owned.map((grant) => grant.id), ['first-purchase-1']);
    const threeOwned = planMilestoneUnlocks(progressState([], { ...quiet, ownedItemIds: ['worn-blade', 'travel-cloak', 'copper-band'] }), [], 'collection');
    assert.deepEqual(threeOwned.map((grant) => grant.id), ['first-purchase-1', 'first-purchase-3']);
    const equipped = planMilestoneUnlocks(progressState([], { ...quiet, equippedSlots: 2 }), [], 'equipment');
    assert.deepEqual(equipped.map((grant) => grant.id), ['equipped-adventurer-1', 'equipped-adventurer-2']);
    const unequipped = planMilestoneUnlocks(progressState([], { ...quiet, equippedSlots: 0 }), equipped.map((grant) => grant.id), 'equipment');
    assert.deepEqual(unequipped, []);
    assert.equal(measureProgress({ type: 'slots_equipped', count: 1 }, progressState([], { equippedSlots: 0 })), 0);
    const paid = applyAchievementRewards(player({ gold: 40, lifetimeGoldEarned: 40 }), character(), burst, timestamp);
    assert.equal(paid.player.gold, 40 + 15 + 35 + 30);
    assert.equal(paid.player.lifetimeGoldEarned, 40 + 15 + 35 + 30);
    assert.equal(paid.character.level, 2);
    assert.equal(paid.character.experience, 5);
    assert.equal(paid.character.unspentStatPoints, STAT_POINTS_PER_LEVEL);
    const paidAgain = applyAchievementRewards(paid.player, paid.character, [], timestamp);
    assert.equal(paidAgain.player.gold, paid.player.gold);
    assert.equal(paidAgain.character.experience, paid.character.experience);
    const milestoneCount = ACHIEVEMENTS.reduce((total, entry) => total + entry.milestones.length, 0);
    assert.equal(ACHIEVEMENTS.length, 23);
    assert.ok(milestoneCount > 20);
}
function checkActivityRules() {
    const now = new Date(2026, 10, 18, 15, 0, 0);
    const at = (year, month, day, hour) => new Date(year, month, day, hour).toISOString();
    const dailyToday = periodKey('daily', now);
    const dailyMonday = periodKey('daily', new Date(2026, 10, 16, 8));
    const weeklyThis = periodKey('weekly', now);
    const weeklyNext = periodKey('weekly', new Date(2026, 10, 23, 9));
    const dailyA = activeQuest({ id: 'daily-a', questType: 'daily', category: 'health' });
    const dailyB = activeQuest({ id: 'daily-b', questType: 'daily', category: 'learning' });
    const weekly = activeQuest({ id: 'weekly-a', questType: 'weekly', category: 'social' });
    const main = activeQuest({ id: 'main-a', questType: 'main', category: 'mindfulness' });
    const stale = createQuest({
        id: 'stale-daily',
        title: 'Yesterday water',
        description: 'A daily from the previous day.',
        category: 'health',
        difficulty: 'easy',
        questType: 'daily',
        source: 'system',
        templateId: 'daily-water',
        assignedPeriod: periodKey('daily', new Date(2026, 10, 17, 8)),
        createdAt: timestamp,
    });
    function occurrence(questId, key, status) {
        return {
            id: `${questId}:${key}`,
            questId,
            periodKey: key,
            status,
            experienceReward: 30,
            goldReward: 12,
            createdAt: timestamp,
            completedAt: status === 'completed' ? timestamp : null,
        };
    }
    function record(input) {
        return {
            id: input.id,
            questId: input.questId,
            playerId: 'player-1',
            occurrenceId: null,
            baseExperience: input.experience,
            bonusExperience: 0,
            bonusLines: [],
            experienceAwarded: input.experience,
            goldAwarded: input.gold,
            completedAt: input.completedAt,
            recordedQuestType: input.questType,
            recordedCategory: input.category,
            recordedPeriodKey: input.periodKey,
        };
    }
    const records = [
        record({
            id: 'c-mon',
            questId: 'daily-a',
            completedAt: at(2026, 10, 16, 8),
            experience: 30,
            gold: 12,
            questType: 'daily',
            category: 'health',
            periodKey: dailyMonday,
        }),
        record({
            id: 'c-weekly',
            questId: 'weekly-a',
            completedAt: at(2026, 10, 17, 20),
            experience: 20,
            gold: 8,
            questType: 'weekly',
            category: 'social',
            periodKey: weeklyThis,
        }),
        record({
            id: 'c-daily',
            questId: 'daily-a',
            completedAt: at(2026, 10, 18, 9),
            experience: 30,
            gold: 12,
            questType: 'daily',
            category: 'health',
            periodKey: dailyToday,
        }),
        record({
            id: 'c-side',
            questId: 'side-home',
            completedAt: at(2026, 10, 18, 11),
            experience: 60,
            gold: 25,
            questType: 'side',
            category: 'home',
            periodKey: null,
        }),
        record({
            id: 'c-prev',
            questId: 'side-old',
            completedAt: at(2026, 10, 15, 18),
            experience: 9,
            gold: 3,
            questType: 'side',
            category: 'home',
            periodKey: null,
        }),
        record({
            id: 'c-next',
            questId: 'weekly-next',
            completedAt: at(2026, 10, 23, 9),
            experience: 100,
            gold: 40,
            questType: 'weekly',
            category: 'social',
            periodKey: weeklyNext,
        }),
        record({
            id: 'c-oct',
            questId: 'side-oct',
            completedAt: at(2026, 9, 2, 12),
            experience: 5,
            gold: 1,
            questType: 'side',
            category: 'exploration',
            periodKey: null,
        }),
    ];
    const quests = [dailyA, dailyB, weekly, main, stale];
    const occurrences = [
        occurrence('daily-a', dailyToday, 'completed'),
        occurrence('daily-b', dailyToday, 'active'),
        occurrence('weekly-a', weeklyThis, 'active'),
        occurrence('stale-daily', periodKey('daily', new Date(2026, 10, 17, 8)), 'completed'),
    ];
    const before = records[2]?.experienceAwarded;
    const overview = activityOverview(quests, occurrences, records, now);
    assert.equal(records[2]?.experienceAwarded, before);
    assert.equal(overview.todayKey, '2026-11-18');
    assert.equal(overview.dailyCompleted, 1);
    assert.equal(overview.dailyTotal, 2);
    assert.equal(overview.todayExperience, 90);
    assert.equal(overview.todayGold, 37);
    assert.equal(overview.weekExperience, 140);
    assert.equal(overview.weekGold, 57);
    assert.equal(overview.weeklyCompleted, 0);
    assert.equal(overview.weeklyTotal, 1);
    assert.deepEqual(overview.week.map((day) => day.dateKey), ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22']);
    assert.deepEqual(overview.week.map((day) => day.active), [true, true, true, false, false, false, false]);
    assert.equal(overview.week[2]?.isToday, true);
    const facts = records.map((item) => ({
        questId: item.questId,
        questType: item.recordedQuestType,
        category: item.recordedCategory,
        periodKey: item.recordedPeriodKey,
    }));
    assert.equal(overview.dailyStreak, activeDailyStreak(facts, now));
    assert.equal(overview.weeklyStreak, activeWeeklyStreak(facts, now));
    assert.equal(overview.dailyStreak, 1);
    assert.equal(overview.weeklyStreak, 1);
    assert.equal(completionDateKey(at(2026, 10, 18, 23)), '2026-11-18');
    assert.equal(completionDateKey(new Date(2026, 10, 19, 0, 30).toISOString()), '2026-11-19');
    const todayRecords = completionsOnDate(records, '2026-11-18');
    assert.equal(todayRecords.length, 2);
    assert.deepEqual(rewardTotals(todayRecords), { experience: 90, gold: 37 });
    assert.equal(completionsOnDate(records, '2026-11-01').length, 0);
    const november = monthCells(2026, 10);
    const october = monthCells(2026, 9);
    assert.equal(november[6], '2026-11-01');
    assert.equal(november.includes('2026-10-02'), false);
    assert.equal(october.includes('2026-10-02'), true);
    assert.equal(monthCells(2026, 0).some((cell) => cell !== null && records.some((item) => completionDateKey(item.completedAt) === cell)), false);
    const suggestions = activitySuggestions(quests, occurrences, now, upcomingMilestone(achievementProgress({ facts, level: 1, lifetimeGoldEarned: 0, pointsSpent: 0, skillsUnlocked: 0, ownedItemIds: [], equippedSlots: 0, today: now }, [])));
    assert.deepEqual(suggestions.map((item) => item.kind), ['daily', 'main', 'side', 'milestone']);
    assert.equal(suggestions[0]?.questId, 'daily-b');
    assert.equal(suggestions[1]?.questId, 'main-a');
    assert.equal(suggestions[3]?.achievementId, 'first-steps');
    const finished = activitySuggestions(quests, [occurrence('daily-a', dailyToday, 'completed'), occurrence('daily-b', dailyToday, 'completed')], now, null);
    assert.equal(finished.some((item) => item.kind === 'daily' || item.kind === 'milestone'), false);
    const taken = SIDE_QUEST_TEMPLATES.map((template) => createQuest({
        id: template.id,
        title: template.id,
        description: 'Taken from the board.',
        category: template.category,
        difficulty: template.difficulty,
        questType: 'side',
        source: 'system',
        templateId: template.id,
        createdAt: timestamp,
    }));
    assert.equal(activitySuggestions(taken, [], now, null).some((item) => item.kind === 'side'), false);
    assert.equal(upcomingMilestone([]), null);
}
function checkCampaignRules() {
    assert.deepEqual([...CAMPAIGN_CHAPTER_STAGE_COUNTS], [5, 10, 15, 15, 15]);
    assert.equal(CAMPAIGN_CHAPTERS.length, 5);
    assert.equal(campaignStageCount(1), 5);
    assert.equal(campaignStageCount(2), 10);
    assert.equal(campaignStageCount(3), 15);
    assert.equal(CAMPAIGN_CHAPTERS.reduce((total, chapter) => total + chapter.stageCount, 0), 60);
    assert.equal(findCampaignStage(1, 0)?.id, 'campaign-ch1-st1');
    assert.ok(skillsForClassCategory('mage', 'active').some((skill) => skill.id === 'arcane_bolt'));
    assert.ok(skillsForClassCategory('warrior', 'active').some((skill) => skill.id === 'power_strike'));
    assert.ok(skillDamage('power_strike', {
        nameKey: 'x',
        hp: 10,
        maxHp: 10,
        mp: 10,
        maxMp: 10,
        attack: 10,
        magic: 5,
        defense: 3,
        agility: 4,
    }, 1) > 0);
    const emptyInventory = {
        playerId: 'p',
        entries: [],
        equipment: { playerId: 'p', weaponItemId: null, armorItemId: null, accessoryItemId: null },
    };
    const progress = defaultCampaignProgress('p', timestamp);
    const battle = startCampaignBattle(progress, character({ classId: 'ranger', level: 3 }), emptyInventory, []);
    assert.equal(battle.outcome, 'ongoing');
    assert.equal(battle.stageIndex, 0);
    let state = battle;
    for (let i = 0; i < 40 && state.outcome === 'ongoing'; i += 1) {
        state = resolveCampaignAction(state, 'attack', null, 1, 0.2);
    }
    assert.equal(state.outcome, 'victory');
    const stage = findCampaignStage(1, 0);
    const win = planCampaignRewards(stage, 'victory', 100, [], EQUIPMENT_CATALOG.map((item) => item.id), 0.99);
    assert.equal(win.experience, stage.experienceReward);
    assert.ok(win.experience < 40);
    assert.equal(win.goldLost, 0);
    const loss = planCampaignRewards(stage, 'defeat', 100, [], [], 0.5);
    assert.equal(loss.goldLost, stage.defeatGoldLoss);
    assert.equal(loss.experience, 0);
    const advanced = advanceCampaignProgress(progress, stage, timestamp);
    assert.equal(advanced.stagesCleared, 1);
    assert.equal(nextPlayableStage(advanced)?.stageIndex, 1);
    let chapterDone = defaultCampaignProgress('p', timestamp);
    for (let stageIndex = 0; stageIndex < 5; stageIndex += 1) {
        chapterDone = advanceCampaignProgress(chapterDone, findCampaignStage(1, stageIndex), timestamp);
    }
    assert.equal(chapterDone.chapterIndex, 2);
    assert.equal(chapterDone.stagesCleared, 0);
}
checkActivityRules();
checkAchievementRules();
checkCampaignRules();

console.log("Web game rules checked.");
