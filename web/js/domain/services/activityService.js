/** @import { AchievementProgress, CompletionFact } from './achievementService.js' */
/** @import { Quest, QuestCompletion, QuestOccurrence, QuestType } from '../types.js' */
import { activeDailyStreak, activeWeeklyStreak, requirementTarget, } from './achievementService.js';
import { isAssignedNow } from './questService.js';
import { localDateKey, mondayOf, periodKey } from './recurrence.js';
import { availableSideTemplates } from './systemQuestService.js';
/** A completion row is enough. Overview totals never recompute rewards. */
/** @typedef {Pick< QuestCompletion, | 'id' | 'questId' | 'completedAt' | 'experienceAwarded' | 'goldAwarded' | 'recordedQuestType' | 'recordedCategory' | 'recordedPeriodKey' >} ActivityRecord */
/**
 * @typedef {Object} DayMark
 * @property {string} dateKey
 * @property {boolean} active
 * @property {boolean} isToday
 */
/**
 * @typedef {Object} ActivityOverview
 * @property {string} todayKey
 * @property {number} dailyCompleted
 * @property {number} dailyTotal
 * @property {number} todayExperience
 * @property {number} todayGold
 * @property {number} dailyStreak
 * @property {number} weeklyCompleted
 * @property {number} weeklyTotal
 * @property {number} weekExperience
 * @property {number} weekGold
 * @property {number} weeklyStreak
 * @property {DayMark[]} week
 */
/** @typedef {'daily' | 'main' | 'side' | 'milestone'} SuggestionKind */
/**
 * @typedef {Object} ActivitySuggestion
 * @property {SuggestionKind} kind
 * @property {string | null} questId
 * @property {string | null} achievementId
 * @property {number | null} current
 * @property {number | null} target
 */
/**
 * @typedef {Object} UpcomingMilestone
 * @property {string} achievementId
 * @property {number} current
 * @property {number} target
 */
/** @type {readonly ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']} */
const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
/**
 * @param {string} completedAt
 * @returns {string}
 */
export function completionDateKey(completedAt) {
    const date = new Date(completedAt);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    return localDateKey(date);
}
/**
 * @param {string} dateKey
 * @returns {(typeof WEEKDAY_KEYS)[number]}
 */
export function weekdayKey(dateKey) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
    const year = Number(match?.[1] ?? 1970);
    const month = Number(match?.[2] ?? 1);
    const day = Number(match?.[3] ?? 1);
    return WEEKDAY_KEYS[new Date(year, month - 1, day).getDay()] ?? 'mon';
}
/**
 * @param {readonly ActivityRecord[]} records
 * @returns {{ experience: number; gold: number }}
 */
export function rewardTotals(records) {
    return records.reduce((totals, record) => ({
        experience: totals.experience + record.experienceAwarded,
        gold: totals.gold + record.goldAwarded,
    }), { experience: 0, gold: 0 });
}
/**
 * @param {readonly ActivityRecord[]} records
 * @param {string} dateKey
 * @returns {ActivityRecord[]}
 */
export function completionsOnDate(records, dateKey) {
    return records
        .filter((record) => completionDateKey(record.completedAt) === dateKey)
        .sort((left, right) => right.completedAt.localeCompare(left.completedAt));
}
/**
 * @param {readonly ActivityRecord[]} records
 * @returns {Set<string>}
 */
export function activeDateKeys(records) {
    return new Set(records.map((record) => completionDateKey(record.completedAt)).filter((key) => key.length > 0));
}
/** Monday-first month grid. Null cells are the padding around the month. */
/**
 * @param {number} year
 * @param {number} month
 * @returns {(string | null)[]}
 */
export function monthCells(year, month) {
    const first = new Date(year, month, 1);
    const pad = (first.getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    /** @type {(string | null)[]} */
    const cells = Array.from({ length: pad }, () => null);
    for (let day = 1; day <= days; day += 1) {
        cells.push(localDateKey(new Date(year, month, day)));
    }
    while (cells.length % 7 !== 0) {
        cells.push(null);
    }
    return cells;
}
/**
 * @param {Date} now
 * @returns {string[]}
 */
function weekDateKeys(now) {
    const monday = mondayOf(now);
    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
        return localDateKey(date);
    });
}
/**
 * @param {readonly ActivityRecord[]} records
 * @returns {CompletionFact[]}
 */
function factsFrom(records) {
    return records.map((record) => ({
        questId: record.questId,
        questType: record.recordedQuestType,
        category: record.recordedCategory,
        periodKey: record.recordedPeriodKey,
    }));
}
/**
 * @param {readonly Quest[]} quests
 * @param {Extract<QuestType, 'daily' | 'weekly'>} questType
 * @param {Date} now
 * @returns {Quest[]}
 */
function assignedQuests(quests, questType, now) {
    return quests
        .filter((quest) => quest.questType === questType && quest.status === 'active' && !quest.archivedAt && isAssignedNow(quest, now))
        .sort((left, right) => left.id.localeCompare(right.id));
}
/**
 * @param {Quest} quest
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Date} now
 * @returns {boolean}
 */
function occurrenceDone(quest, occurrences, now) {
    if (quest.recurrence === 'none') {
        return false;
    }
    const key = periodKey(quest.recurrence, now);
    return occurrences.some((occurrence) => occurrence.questId === quest.id && occurrence.periodKey === key && occurrence.status === 'completed');
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Extract<QuestType, 'daily' | 'weekly'>} questType
 * @param {Date} now
 * @returns {{ completed: number; total: number }}
 */
function periodCounts(quests, occurrences, questType, now) {
    const assigned = assignedQuests(quests, questType, now);
    return {
        completed: assigned.filter((quest) => occurrenceDone(quest, occurrences, now)).length,
        total: assigned.length,
    };
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {readonly ActivityRecord[]} records
 * @param {Date} now
 * @returns {ActivityOverview}
 */
export function activityOverview(quests, occurrences, records, now) {
    const todayKey = localDateKey(now);
    const weekKeys = weekDateKeys(now);
    const todayRecords = completionsOnDate(records, todayKey);
    const weekRecords = records.filter((record) => weekKeys.includes(completionDateKey(record.completedAt)));
    const todayRewards = rewardTotals(todayRecords);
    const weekRewards = rewardTotals(weekRecords);
    const daily = periodCounts(quests, occurrences, 'daily', now);
    const weekly = periodCounts(quests, occurrences, 'weekly', now);
    const facts = factsFrom(records);
    const active = activeDateKeys(records);
    return {
        todayKey,
        dailyCompleted: daily.completed,
        dailyTotal: daily.total,
        todayExperience: todayRewards.experience,
        todayGold: todayRewards.gold,
        dailyStreak: activeDailyStreak(facts, now),
        weeklyCompleted: weekly.completed,
        weeklyTotal: weekly.total,
        weekExperience: weekRewards.experience,
        weekGold: weekRewards.gold,
        weeklyStreak: activeWeeklyStreak(facts, now),
        week: weekKeys.map((dateKey) => ({
            dateKey,
            active: active.has(dateKey),
            isToday: dateKey === todayKey,
        })),
    };
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Extract<QuestType, 'daily' | 'weekly'>} questType
 * @param {Date} now
 * @returns {string | null}
 */
export function firstOpenQuest(quests, occurrences, questType, now) {
    return assignedQuests(quests, questType, now).find((quest) => !occurrenceDone(quest, occurrences, now))?.id ?? null;
}
/**
 * @param {readonly AchievementProgress[]} views
 * @returns {UpcomingMilestone | null}
 */
export function upcomingMilestone(views) {
    const ranked = views.flatMap((view, index) => {
        if (!view.next) {
            return [];
        }
        const target = requirementTarget(view.next.requirement);
        return [{ achievementId: view.achievement.id, current: view.progress, target, index }];
    });
    if (ranked.length === 0) {
        return null;
    }
    ranked.sort((left, right) => {
        const leftRatio = left.target === 0 ? 1 : left.current / left.target;
        const rightRatio = right.target === 0 ? 1 : right.current / right.target;
        if (rightRatio !== leftRatio) {
            return rightRatio - leftRatio;
        }
        return left.index - right.index;
    });
    const best = ranked[0];
    if (!best) {
        return null;
    }
    return { achievementId: best.achievementId, current: best.current, target: best.target };
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Date} now
 * @param {UpcomingMilestone | null} milestone
 * @returns {ActivitySuggestion[]}
 */
export function activitySuggestions(quests, occurrences, now, milestone) {
    /** @type {ActivitySuggestion[]} */
    const suggestions = [];
    const dailyId = firstOpenQuest(quests, occurrences, 'daily', now);
    if (dailyId) {
        suggestions.push({ kind: 'daily', questId: dailyId, achievementId: null, current: null, target: null });
    }
    const main = quests
        .filter((quest) => quest.questType === 'main' && quest.status === 'active' && !quest.archivedAt)
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id))[0];
    if (main) {
        suggestions.push({ kind: 'main', questId: main.id, achievementId: null, current: null, target: null });
    }
    if (availableSideTemplates(quests).length > 0) {
        suggestions.push({ kind: 'side', questId: null, achievementId: null, current: null, target: null });
    }
    if (milestone) {
        suggestions.push({
            kind: 'milestone',
            questId: null,
            achievementId: milestone.achievementId,
            current: milestone.current,
            target: milestone.target,
        });
    }
    return suggestions;
}
