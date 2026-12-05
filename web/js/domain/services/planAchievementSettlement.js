/** @import { Character, CharacterSkill, Player, QuestCompletion, UnlockedAchievement, AchievementStreak, Equipment } from '../types.js' */
/** @import { AchievementScope, MilestoneGrant, CompletionFact } from './achievementService.js' */
import { activeDailyStreak, activeWeeklyStreak, applyAchievementRewards, latestDailyPeriod, latestWeeklyPeriod, occupiedSlotCount, ownedCatalogItemIds, planMilestoneUnlocks, pointsSpent, } from './achievementService.js';
import { planAdventureSkillSync } from './planAdventureSkillSync.js';
/**
 * @typedef {Object} AchievementSettlementInput
 * @property {Player} player
 * @property {Character} character
 * @property {readonly QuestCompletion[]} completions
 * @property {readonly CharacterSkill[]} skills
 * @property {readonly string[]} ownedItemIds
 * @property {number} equippedSlots
 * @property {AchievementScope} scope
 * @property {Date} now
 * @property {string} unlockedAt
 * @property {readonly UnlockedAchievement[]} existingUnlocks
 */
/**
 * @typedef {Object} AchievementSettlement
 * @property {Player} player
 * @property {Character} character
 * @property {MilestoneGrant[]} grants
 * @property {UnlockedAchievement[]} unlocks Only new rows to persist.
 * @property {CharacterSkill[]} skills
 * @property {CharacterSkill[]} createdSkills Only new rows to persist.
 * @property {string[]} newSkillIds
 * @property {number} levelsGained Levels from milestone rewards only.
 * @property {AchievementStreak|null} streak Null outside quest scope.
 */
/**
 * Pure half of settleAchievements. All queried data is supplied by the caller.
 * Evaluate once before granting rewards and before syncing adventure skills;
 * rewards or newly synced skills never trigger a second pass in this event.
 * @param {AchievementSettlementInput} input
 * @returns {AchievementSettlement}
 */
export function planAchievementSettlement(input) {
    const facts = input.completions.map(completion => ({
        questId: completion.questId,
        questType: completion.recordedQuestType,
        category: completion.recordedCategory,
        periodKey: completion.recordedPeriodKey,
    }));
    const grants = planMilestoneUnlocks({
        facts, level: input.character.level, lifetimeGoldEarned: input.player.lifetimeGoldEarned,
        pointsSpent: pointsSpent(input.character.stats), skillsUnlocked: input.skills.length,
        ownedItemIds: ownedCatalogItemIds(input.ownedItemIds), equippedSlots: input.equippedSlots,
        today: input.now,
    }, input.existingUnlocks.map(entry => entry.milestoneId), input.scope);
    const rewarded = applyAchievementRewards(input.player, input.character, grants, input.unlockedAt);
    const unlocks = grants.map(grant => ({
        playerId: input.player.id, achievementId: grant.achievementId, milestoneId: grant.milestoneId,
        unlockedAt: input.unlockedAt, goldAwarded: grant.gold, experienceAwarded: grant.experience,
    }));
    const streak = input.scope === 'quest' ? {
        playerId: input.player.id,
        dailyStreak: activeDailyStreak(facts, input.now), dailyLastPeriod: latestDailyPeriod(facts),
        weeklyStreak: activeWeeklyStreak(facts, input.now), weeklyLastPeriod: latestWeeklyPeriod(facts),
    } : null;
    const adventure = planAdventureSkillSync(rewarded.character, input.skills, input.unlockedAt);
    return { ...rewarded, grants, unlocks, ...adventure, streak };
}
/** @param {Pick<Equipment, 'weaponItemId'|'armorItemId'|'accessoryItemId'>} equipment @returns {number} */
export function equippedSlotsFrom(equipment) {
    return occupiedSlotCount([equipment.weaponItemId, equipment.armorItemId, equipment.accessoryItemId]);
}
