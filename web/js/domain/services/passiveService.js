/** @import { PassiveExperienceShare, Quest, QuestCategory, QuestDifficulty, QuestOccurrence, QuestType } from '../types.js' */
import { SKILLS } from '../catalog/skills.js';
import { PASSIVE_EXPERIENCE_RATE } from '../rules.js';
import { localDateKey } from './recurrence.js';
/** @typedef {| { kind: 'categories'; categories: readonly QuestCategory[] } | { kind: 'questTypes'; questTypes: readonly QuestType[] } | { kind: 'difficulties'; difficulties: readonly QuestDifficulty[] } | { kind: 'dailyStreak' } | { kind: 'dailyFollowUp' }} PassiveEffect */
/**
 * One place decides which quests a passive skill matches.
 * Home is absent on purpose: it is the neutral category.
 */
/** @type {Record<string, PassiveEffect>} */
const PASSIVE_EFFECTS = {
    warrior_core: { kind: 'categories', categories: ['fitness'] },
    discipline: { kind: 'categories', categories: ['fitness'] },
    endurance: { kind: 'categories', categories: ['health', 'fitness'] },
    unbreakable: { kind: 'dailyStreak' },
    iron_guard: { kind: 'categories', categories: ['health'] },
    bulwark: { kind: 'difficulties', difficulties: ['hard', 'epic', 'legendary'] },
    mage_core: { kind: 'categories', categories: ['learning'] },
    insight: { kind: 'categories', categories: ['learning'] },
    'deep-understanding': { kind: 'categories', categories: ['learning'] },
    'arcane-insight': { kind: 'questTypes', questTypes: ['main'] },
    warding_mind: { kind: 'categories', categories: ['mindfulness'] },
    clarity: { kind: 'questTypes', questTypes: ['weekly'] },
    assassin_core: { kind: 'categories', categories: ['work', 'mindfulness'] },
    veil: { kind: 'categories', categories: ['work', 'mindfulness'] },
    'silent-momentum': { kind: 'dailyFollowUp' },
    'perfect-execution': { kind: 'difficulties', difficulties: ['hard', 'epic', 'legendary'] },
    smoke_veil: { kind: 'categories', categories: ['work'] },
    ghostwalk: { kind: 'dailyFollowUp' },
    ranger_core: { kind: 'categories', categories: ['exploration'] },
    trail: { kind: 'categories', categories: ['exploration'] },
    adaptability: { kind: 'categories', categories: ['creative', 'social'] },
    pathfinder: { kind: 'questTypes', questTypes: ['weekly'] },
    camouflage: { kind: 'categories', categories: ['exploration'] },
    wild_sense: { kind: 'categories', categories: ['creative', 'social'] },
};
/**
 * @typedef {Object} PassiveRewardInput
 * @property {number} baseExperience
 * @property {Pick<Quest, 'id' | 'category' | 'questType' | 'difficulty'>} quest
 * @property {Readonly<Record<string, number>>} skillLevels
 * @property {readonly QuestOccurrence[]} occurrences
 * @property {readonly Quest[]} quests
 * @property {Date} completedAt
 */
/**
 * @param {Date} date
 * @returns {string}
 */
function previousLocalDateKey(date) {
    const local = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    return localDateKey(local);
}
/**
 * @param {readonly Quest[]} quests
 * @returns {Set<string>}
 */
function dailyQuestIds(quests) {
    return new Set(quests.filter((quest) => quest.questType === 'daily').map((quest) => quest.id));
}
/**
 * @param {PassiveEffect} effect
 * @param {PassiveRewardInput} input
 * @returns {boolean}
 */
function effectMatches(effect, input) {
    const { quest } = input;
    if (effect.kind === 'categories') {
        return effect.categories.includes(quest.category);
    }
    if (effect.kind === 'questTypes') {
        return effect.questTypes.includes(quest.questType);
    }
    if (effect.kind === 'difficulties') {
        return effect.difficulties.includes(quest.difficulty);
    }
    const dailies = dailyQuestIds(input.quests);
    if (!dailies.has(quest.id) && quest.questType !== 'daily') {
        return false;
    }
    if (quest.questType !== 'daily') {
        return false;
    }
    if (effect.kind === 'dailyStreak') {
        const yesterday = `day:${previousLocalDateKey(input.completedAt)}`;
        return input.occurrences.some((occurrence) => occurrence.status === 'completed' &&
            occurrence.periodKey === yesterday &&
            dailies.has(occurrence.questId));
    }
    const today = `day:${localDateKey(input.completedAt)}`;
    return input.occurrences.some((occurrence) => occurrence.status === 'completed' &&
        occurrence.periodKey === today &&
        occurrence.questId !== quest.id &&
        dailies.has(occurrence.questId));
}
/** One rounded share per matching skill, in the order the skills were unlocked. */
/**
 * @param {PassiveRewardInput} input
 * @returns {PassiveExperienceShare[]}
 */
export function passiveExperienceShares(input) {
    if (!Number.isInteger(input.baseExperience) || input.baseExperience < 0) {
        return [];
    }
    /** @type {PassiveExperienceShare[]} */
    const shares = [];
    for (const [skillId, level] of Object.entries(input.skillLevels)) {
        const skill = SKILLS.find((entry) => entry.id === skillId);
        const effect = PASSIVE_EFFECTS[skillId];
        if (!skill || skill.category !== 'passive' || !effect || !effectMatches(effect, input)) {
            continue;
        }
        const rank = Math.max(1, Math.min(5, level));
        const rate = PASSIVE_EXPERIENCE_RATE * (1 + 0.2 * (rank - 1));
        const experience = Math.round(input.baseExperience * rate);
        if (experience > 0) {
            shares.push({ skillId, experience });
        }
    }
    return shares;
}
/** Extra experience from unlocked passives. The base reward is not included. */
/**
 * @param {PassiveRewardInput} input
 * @returns {number}
 */
export function passiveExperienceBonus(input) {
    return passiveExperienceShares(input).reduce((total, share) => total + share.experience, 0);
}
