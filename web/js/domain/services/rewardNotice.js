/** @import { MilestoneGrant } from './achievementService.js' */
/** @import { QuestCompletionResult } from './questService.js' */
/** @import { Quest, QuestCompletion } from '../types.js' */
import { STAT_POINTS_PER_LEVEL } from '../rules.js';
/** A stored quest reward, an achievement grant, or both. Dismissing it changes nothing. */
/** @typedef {| { source: 'quest'; quest: Quest; completion: QuestCompletion; level: number; levelsGained: number; pointsEarned: number; milestones: MilestoneGrant[]; } | { source: 'achievement'; quest: null; completion: null; level: number; levelsGained: number; pointsEarned: number; milestones: MilestoneGrant[]; }} QuestRewardNotice */
/**
 * Copies the stored completion onto a notice. It does not look at current skills
 * or compute a new bonus.
 */
/**
 * @param {QuestCompletionResult} result
 * @param {readonly MilestoneGrant[]} [milestones]
 * @param {number} [achievementLevels]
 * @param {number} [finalLevel]
 * @returns {Extract<QuestRewardNotice, { source: 'quest' }>}
 */
export function questRewardNotice(result, milestones = [], achievementLevels = 0, finalLevel = result.character.level) {
    const levelsGained = result.levelsGained + achievementLevels;
    return {
        source: 'quest',
        quest: result.quest,
        completion: result.completion,
        level: finalLevel,
        levelsGained,
        pointsEarned: levelsGained * STAT_POINTS_PER_LEVEL,
        milestones: [...milestones],
    };
}
/**
 * @param {{ level: number; levelsGained: number; milestones: readonly MilestoneGrant[]; }} input
 * @returns {Extract<QuestRewardNotice, { source: 'achievement' }>}
 */
export function achievementRewardNotice(input) {
    return {
        source: 'achievement',
        quest: null,
        completion: null,
        level: input.level,
        levelsGained: input.levelsGained,
        pointsEarned: input.levelsGained * STAT_POINTS_PER_LEVEL,
        milestones: [...input.milestones],
    };
}
