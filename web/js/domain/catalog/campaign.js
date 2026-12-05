/** @import { CampaignChapter, CampaignStage } from '../types.js' */
import { CAMPAIGN_CHAPTER_STAGE_COUNTS } from '../rules.js';
/** @type {readonly [ { id: 'campaign-ashwood', enemyPrefix: 'ash' }, { id: 'campaign-mirepath', enemyPrefix: 'mire' }, { id: 'campaign-ironvale', enemyPrefix: 'iron' }, { id: 'campaign-stormreach', enemyPrefix: 'storm' }, { id: 'campaign-nightspire', enemyPrefix: 'night' }, ]} */
const CHAPTER_META = [
    { id: 'campaign-ashwood', enemyPrefix: 'ash' },
    { id: 'campaign-mirepath', enemyPrefix: 'mire' },
    { id: 'campaign-ironvale', enemyPrefix: 'iron' },
    { id: 'campaign-stormreach', enemyPrefix: 'storm' },
    { id: 'campaign-nightspire', enemyPrefix: 'night' },
];
/** @type {readonly ['wolf', 'bandit', 'shade', 'brute', 'wisp', 'scout', 'guard', 'beast']} */
const ENEMY_KEYS = ['wolf', 'bandit', 'shade', 'brute', 'wisp', 'scout', 'guard', 'beast'];
/**
 * @param {number} chapterIndex
 * @param {number} stageIndex
 * @returns {Pick< CampaignStage, 'experienceReward' | 'goldReward' | 'defeatGoldLoss' | 'lootChance' >}
 */
function stageRewards(chapterIndex, stageIndex) {
    return {
        // Intentionally small — daily quests stay the main EXP source.
        experienceReward: 4 + chapterIndex * 2 + Math.floor(stageIndex / 4),
        goldReward: 2 + chapterIndex + Math.floor(stageIndex / 5),
        defeatGoldLoss: 8 + chapterIndex * 6 + stageIndex,
        lootChance: 0.12 + chapterIndex * 0.03,
    };
}
/**
 * @param {number} chapterIndex
 * @param {number} stageIndex
 * @param {string} enemyPrefix
 * @returns {CampaignStage}
 */
function buildStage(chapterIndex, stageIndex, enemyPrefix) {
    const scale = chapterIndex * 4 + stageIndex;
    const enemyKey = ENEMY_KEYS[stageIndex % ENEMY_KEYS.length];
    const rewards = stageRewards(chapterIndex, stageIndex);
    return {
        id: `campaign-ch${chapterIndex}-st${stageIndex + 1}`,
        chapterIndex,
        stageIndex,
        enemy: {
            nameKey: `campaign.enemies.${enemyPrefix}_${enemyKey}`,
            maxHp: 28 + scale * 7,
            attack: 5 + scale * 2,
            defense: 2 + Math.floor(scale * 0.8),
        },
        ...rewards,
    };
}
/**
 * @param {number} chapterIndex
 * @returns {CampaignChapter}
 */
function buildChapter(chapterIndex) {
    const meta = CHAPTER_META[chapterIndex - 1];
    const stageCount = CAMPAIGN_CHAPTER_STAGE_COUNTS[chapterIndex - 1];
    const stages = Array.from({ length: stageCount }, (_, stageIndex) => buildStage(chapterIndex, stageIndex, meta.enemyPrefix));
    return {
        index: chapterIndex,
        id: meta.id,
        stageCount,
        stages,
    };
}
/** @type {readonly CampaignChapter[]} */
export const CAMPAIGN_CHAPTERS = [1, 2, 3, 4, 5].map(buildChapter);
/**
 * @param {number} index
 * @returns {CampaignChapter | null}
 */
export function findCampaignChapter(index) {
    return CAMPAIGN_CHAPTERS.find((chapter) => chapter.index === index) ?? null;
}
/**
 * @param {number} chapterIndex
 * @param {number} stageIndex
 * @returns {CampaignStage | null}
 */
export function findCampaignStage(chapterIndex, stageIndex) {
    const chapter = findCampaignChapter(chapterIndex);
    return chapter?.stages[stageIndex] ?? null;
}
/**
 * @param {number} chapterIndex
 * @returns {number}
 */
export function campaignStageCount(chapterIndex) {
    return findCampaignChapter(chapterIndex)?.stageCount ?? 0;
}
