/** @import { Achievement, AchievementMilestone, Character, CharacterStats, MilestoneRequirement, Player, QuestCategory, QuestType, UnlockedAchievement } from '../types.js' */
import { ACHIEVEMENTS } from '../catalog/achievements.js';
import { EQUIPMENT_CATALOG } from '../catalog/items.js';
import { assertNever } from '../errors.js';
import { applyExperience } from './levelService.js';
import { localDateKey, mondayOf } from './recurrence.js';
import { BASE_STAT_VALUE } from '../rules.js';
import { STAT_KEYS } from '../types.js';
/** @typedef {'quest' | 'collection' | 'equipment' | 'attributes'} AchievementScope */
/**
 * @typedef {Object} CompletionFact
 * @property {string} questId
 * @property {QuestType | null} questType
 * @property {QuestCategory | null} category
 * @property {string | null} periodKey
 */
/**
 * @typedef {Object} AchievementProgressState
 * @property {readonly CompletionFact[]} facts
 * @property {number} level
 * @property {number} lifetimeGoldEarned
 * @property {number} pointsSpent
 * @property {number} skillsUnlocked
 * @property {readonly string[]} ownedItemIds
 * @property {number} equippedSlots
 * @property {Date} today
 */
/**
 * @typedef {Object} MilestoneGrant
 * @property {string} id
 * @property {string} achievementId
 * @property {string} milestoneId
 * @property {number} tier
 * @property {number} gold
 * @property {number} experience
 */
/**
 * @typedef {Object} MilestoneProgress
 * @property {AchievementMilestone} milestone
 * @property {boolean} unlocked
 */
/**
 * @typedef {Object} AchievementProgress
 * @property {Achievement} achievement
 * @property {number} progress
 * @property {MilestoneProgress[]} milestones
 * @property {AchievementMilestone | null} next
 * @property {boolean} complete
 */
/** @type {Record<AchievementScope, ReadonlySet<MilestoneRequirement['type']>>} */
const SCOPE_TYPES = {
    quest: new Set([
        'quests_completed',
        'quest_type_completed',
        'category_completed',
        'level_reached',
        'points_spent',
        'skills_unlocked',
        'daily_streak',
        'weekly_streak',
        'exploration_completed',
        'exploration_distinct',
        'gold_earned',
    ]),
    collection: new Set(['items_owned']),
    equipment: new Set(['slots_equipped']),
    attributes: new Set(['points_spent']),
};
const catalogItemIds = new Set(EQUIPMENT_CATALOG.map((item) => item.id));
/**
 * @param {CharacterStats} stats
 * @returns {number}
 */
export function pointsSpent(stats) {
    return STAT_KEYS.reduce((total, key) => total + Math.max(0, stats[key] - BASE_STAT_VALUE), 0);
}
/**
 * @param {readonly string[]} itemIds
 * @returns {string[]}
 */
export function ownedCatalogItemIds(itemIds) {
    return [...new Set(itemIds.filter((id) => catalogItemIds.has(id)))];
}
/**
 * @param {readonly (string | null)[]} slots
 * @returns {number}
 */
export function occupiedSlotCount(slots) {
    return slots.filter((slot) => slot !== null).length;
}
/**
 * @param {readonly CompletionFact[]} facts
 * @param {'day' | 'week'} prefix
 * @returns {string[]}
 */
function periodDates(facts, prefix) {
    const dates = new Set();
    for (const fact of facts) {
        if (fact.periodKey?.startsWith(`${prefix}:`)) {
            dates.add(fact.periodKey.slice(prefix.length + 1));
        }
    }
    return [...dates].sort();
}
/**
 * @param {string} isoDate
 * @param {number} days
 * @returns {string}
 */
function shiftDate(isoDate, days) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
    const year = Number(match?.[1] ?? 0);
    const month = Number(match?.[2] ?? 1);
    const day = Number(match?.[3] ?? 1);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    return localDateKey(date);
}
/**
 * @param {readonly string[]} dates
 * @param {string} anchor
 * @param {number} stepDays
 * @returns {number}
 */
function trailingStreak(dates, anchor, stepDays) {
    if (!dates.includes(anchor)) {
        return 0;
    }
    let streak = 1;
    let cursor = anchor;
    const present = new Set(dates);
    for (;;) {
        cursor = shiftDate(cursor, -stepDays);
        if (!present.has(cursor)) {
            return streak;
        }
        streak += 1;
    }
}
/**
 * Consecutive local days ending today, or yesterday when today's daily is still open.
 * A gap, or a latest day older than yesterday, returns 0. Duplicate dates count once.
 */
/**
 * @param {readonly CompletionFact[]} facts
 * @param {Date} today
 * @returns {number}
 */
export function activeDailyStreak(facts, today) {
    const dates = periodDates(facts, 'day');
    if (dates.length === 0) {
        return 0;
    }
    const todayKey = localDateKey(today);
    const anchor = dates.includes(todayKey) ? todayKey : shiftDate(todayKey, -1);
    return trailingStreak(dates, anchor, 1);
}
/**
 * Consecutive local weeks ending this week, or last week when this week's weekly is still open.
 * Weeks are the Monday keys already used by quest occurrences.
 */
/**
 * @param {readonly CompletionFact[]} facts
 * @param {Date} today
 * @returns {number}
 */
export function activeWeeklyStreak(facts, today) {
    const dates = periodDates(facts, 'week');
    if (dates.length === 0) {
        return 0;
    }
    const thisWeek = localDateKey(mondayOf(today));
    const anchor = dates.includes(thisWeek) ? thisWeek : shiftDate(thisWeek, -7);
    return trailingStreak(dates, anchor, 7);
}
/**
 * @param {readonly CompletionFact[]} facts
 * @returns {string | null}
 */
export function latestDailyPeriod(facts) {
    const dates = periodDates(facts, 'day');
    const latest = dates[dates.length - 1];
    return latest ? `day:${latest}` : null;
}
/**
 * @param {readonly CompletionFact[]} facts
 * @returns {string | null}
 */
export function latestWeeklyPeriod(facts) {
    const dates = periodDates(facts, 'week');
    const latest = dates[dates.length - 1];
    return latest ? `week:${latest}` : null;
}
/**
 * @param {MilestoneRequirement} requirement
 * @returns {number}
 */
export function requirementTarget(requirement) {
    switch (requirement.type) {
        case 'quests_completed':
        case 'quest_type_completed':
        case 'category_completed':
        case 'points_spent':
        case 'skills_unlocked':
        case 'exploration_completed':
        case 'exploration_distinct':
        case 'items_owned':
        case 'slots_equipped':
            return requirement.count;
        case 'level_reached':
            return requirement.level;
        case 'daily_streak':
            return requirement.days;
        case 'weekly_streak':
            return requirement.weeks;
        case 'gold_earned':
            return requirement.amount;
        default:
            return assertNever(requirement);
    }
}
/**
 * @param {MilestoneRequirement} requirement
 * @param {AchievementProgressState} state
 * @returns {number}
 */
export function measureProgress(requirement, state) {
    switch (requirement.type) {
        case 'quests_completed':
            return state.facts.length;
        case 'quest_type_completed':
            return state.facts.filter((fact) => fact.questType === requirement.questType).length;
        case 'category_completed':
            return state.facts.filter((fact) => fact.category === requirement.category).length;
        case 'level_reached':
            return state.level;
        case 'points_spent':
            return state.pointsSpent;
        case 'skills_unlocked':
            return state.skillsUnlocked;
        case 'daily_streak':
            return activeDailyStreak(state.facts, state.today);
        case 'weekly_streak':
            return activeWeeklyStreak(state.facts, state.today);
        case 'exploration_completed':
            return state.facts.filter((fact) => fact.category === 'exploration').length;
        case 'exploration_distinct':
            return new Set(state.facts.filter((fact) => fact.category === 'exploration' && fact.questId).map((fact) => fact.questId)).size;
        case 'items_owned':
            return ownedCatalogItemIds(state.ownedItemIds).length;
        case 'slots_equipped':
            return state.equippedSlots;
        case 'gold_earned':
            return state.lifetimeGoldEarned;
        default:
            return assertNever(requirement);
    }
}
/**
 * @param {AchievementProgressState} state
 * @param {readonly string[]} unlockedMilestoneIds
 * @param {AchievementScope} [scope]
 * @returns {MilestoneGrant[]}
 */
export function planMilestoneUnlocks(state, unlockedMilestoneIds, scope = 'quest') {
    const unlocked = new Set(unlockedMilestoneIds);
    const allowed = SCOPE_TYPES[scope];
    /** @type {MilestoneGrant[]} */
    const grants = [];
    for (const achievement of ACHIEVEMENTS) {
        achievement.milestones.forEach((tier, index) => {
            if (!allowed.has(tier.requirement.type) || unlocked.has(tier.id)) {
                return;
            }
            if (measureProgress(tier.requirement, state) >= requirementTarget(tier.requirement)) {
                grants.push({
                    id: tier.id,
                    achievementId: achievement.id,
                    milestoneId: tier.id,
                    tier: index + 1,
                    gold: tier.reward.gold,
                    experience: tier.reward.experience,
                });
            }
        });
    }
    return grants;
}
/**
 * Adds each grant's gold and experience once. It does not evaluate achievements again,
 * so experience from a milestone cannot unlock another milestone in the same pass.
 */
/**
 * @param {Player} player
 * @param {Character} character
 * @param {readonly MilestoneGrant[]} grants
 * @param {string} updatedAt
 * @returns {{ player: Player; character: Character; levelsGained: number }}
 */
export function applyAchievementRewards(player, character, grants, updatedAt) {
    if (grants.length === 0) {
        return { player, character, levelsGained: 0 };
    }
    let nextPlayer = player;
    let nextCharacter = character;
    let levelsGained = 0;
    for (const grant of grants) {
        const progress = applyExperience(nextCharacter, grant.experience);
        levelsGained += progress.levelsGained;
        nextCharacter = {
            ...nextCharacter,
            level: progress.level,
            experience: progress.experience,
            unspentStatPoints: progress.unspentStatPoints,
            unspentSkillPoints: progress.unspentSkillPoints,
            updatedAt,
        };
        nextPlayer = {
            ...nextPlayer,
            gold: nextPlayer.gold + grant.gold,
            lifetimeGoldEarned: nextPlayer.lifetimeGoldEarned + grant.gold,
            updatedAt,
        };
    }
    return { player: nextPlayer, character: nextCharacter, levelsGained };
}
/**
 * @param {AchievementProgressState} state
 * @param {readonly UnlockedAchievement[]} unlocked
 * @returns {AchievementProgress[]}
 */
export function achievementProgress(state, unlocked) {
    const open = new Set(unlocked.map((entry) => entry.milestoneId));
    return ACHIEVEMENTS.map((achievement) => {
        const milestones = achievement.milestones.map((tier) => ({
            milestone: tier,
            unlocked: open.has(tier.id),
        }));
        const next = milestones.find((entry) => !entry.unlocked)?.milestone ?? null;
        const progress = next ? measureProgress(next.requirement, state) : requirementTarget(/** @type {AchievementMilestone} */ (achievement.milestones.at(-1)).requirement);
        return {
            achievement,
            progress,
            milestones,
            next,
            complete: next === null,
        };
    });
}
/**
 * @param {readonly UnlockedAchievement[]} unlocked
 * @param {number} [limit]
 * @returns {UnlockedAchievement[]}
 */
export function recentUnlocks(unlocked, limit = 4) {
    return [...unlocked].sort((left, right) => right.unlockedAt.localeCompare(left.unlockedAt)).slice(0, limit);
}
/**
 * @param {readonly UnlockedAchievement[]} unlocked
 * @returns {{ unlockedCount: number; totalCount: number; percent: number; }}
 */
export function milestoneTotals(unlocked) {
    const totalCount = ACHIEVEMENTS.reduce((total, achievement) => total + achievement.milestones.length, 0);
    const unlockedCount = unlocked.length;
    return {
        unlockedCount,
        totalCount,
        percent: totalCount === 0 ? 0 : Math.floor((unlockedCount * 100) / totalCount),
    };
}
