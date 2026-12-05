/** @import { QuestDifficulty, Reward } from '../types.js' */
import { QUEST_EXPERIENCE, QUEST_GOLD } from '../rules.js';
/**
 * @param {QuestDifficulty} difficulty
 * @returns {Reward}
 */
export function rewardForDifficulty(difficulty) {
    return {
        experience: QUEST_EXPERIENCE[difficulty],
        gold: QUEST_GOLD[difficulty],
        itemIds: [],
    };
}
