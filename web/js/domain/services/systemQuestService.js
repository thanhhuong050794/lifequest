/** @import { SystemQuestTemplate } from '../catalog/systemQuests/index.js' */
/** @import { QuestEntry, QuestText } from './questService.js' */
/** @import { CharacterClassId, Quest, QuestType, StoredClassId } from '../types.js' */
import { DAILY_QUEST_TEMPLATES, SIDE_QUEST_TEMPLATES, STARTER_CHAPTER_ID, SYSTEM_QUEST_TEMPLATES, WEEKLY_QUEST_TEMPLATES, systemQuestTemplate, } from '../catalog/systemQuests/index.js';
import { DomainError } from '../errors.js';
import { localDateKey, mondayOf, periodKey } from './recurrence.js';
import { createQuest, questEntries, } from './questService.js';
import { CHARACTER_CLASS_IDS } from '../types.js';
const DAILY_ASSIGNMENT_COUNT = 3;
const WEEKLY_ASSIGNMENT_COUNT = 3;
/**
 * @typedef {Object} SystemQuestPlan
 * @property {Quest[]} created
 * @property {Quest[]} updated
 */
/**
 * @typedef {Object} QuestLogSections
 * @property {QuestEntry[]} story
 * @property {QuestEntry[]} dailies
 * @property {QuestEntry[]} weeklies
 * @property {QuestEntry[]} acceptedSides
 * @property {QuestEntry[]} custom
 */
/**
 * Assignment uses the device's local calendar date, the same calendar as quest
 * period keys. The serial is that date written as UTC midnight, so a daylight-saving
 * shift cannot repeat or skip a local day, and the language does not change the set.
 */
/**
 * @param {Date} date
 * @returns {number}
 */
export function localDaySerial(date) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
/**
 * @param {Date} date
 * @returns {number}
 */
export function localWeekSerial(date) {
    const monday = mondayOf(date);
    return Math.floor(localDaySerial(monday) / 7);
}
/**
 * @template T
 * @param {readonly T[]} templates
 * @param {number} count
 * @param {number} serial
 * @returns {T[]}
 */
export function selectTemplates(templates, count, serial) {
    if (templates.length === 0 || count <= 0) {
        return [];
    }
    const start = ((serial % templates.length) + templates.length) % templates.length;
    return Array.from({ length: Math.min(count, templates.length) }, (_, offset) => {
        const template = templates[(start + offset) % templates.length];
        if (!template) {
            throw new DomainError('not_found');
        }
        return template;
    });
}
/**
 * @param {Date} date
 * @returns {readonly SystemQuestTemplate[]}
 */
export function assignedDailyTemplates(date) {
    return selectTemplates(DAILY_QUEST_TEMPLATES, DAILY_ASSIGNMENT_COUNT, localDaySerial(date));
}
/**
 * @param {Date} date
 * @returns {readonly SystemQuestTemplate[]}
 */
export function assignedWeeklyTemplates(date) {
    return selectTemplates(WEEKLY_QUEST_TEMPLATES, WEEKLY_ASSIGNMENT_COUNT, localWeekSerial(date));
}
/** Affinity is a suggestion. Every class can take every template. */
/**
 * @param {SystemQuestTemplate} _template
 * @param {StoredClassId | null} _classId
 * @returns {boolean}
 */
export function isQuestOpenToClass(_template, _classId) {
    return true;
}
/**
 * @param {SystemQuestTemplate} template
 * @param {StoredClassId | null} classId
 * @returns {boolean}
 */
export function templateRecommendsClass(template, classId) {
    if (!classId || !/** @type {readonly string[]} */ (CHARACTER_CLASS_IDS).includes(classId)) {
        return false;
    }
    return template.affinity.includes(/** @type {CharacterClassId} */ (classId));
}
/**
 * @param {readonly Quest[]} quests
 * @param {Date} now
 * @param {string} timestamp
 * @param {() => string} createId
 * @returns {SystemQuestPlan}
 */
export function planSystemQuestChanges(quests, now, timestamp, createId) {
    const pool = [...quests];
    /** @type {Quest[]} */
    const created = [];
    /** @type {Quest[]} */
    const updated = [];
    /** @type {(templateId: string) => Quest | undefined} */
    const findTemplate = (templateId) => pool.find((quest) => quest.templateId === templateId);
    /** @type {(quest: Quest) => void} */
    const remember = (quest) => {
        const index = pool.findIndex((item) => item.id === quest.id);
        if (index >= 0) {
            pool[index] = quest;
            return;
        }
        pool.push(quest);
    };
    /** @type {(template: SystemQuestTemplate, parentQuestId: string | null, assignedPeriod: string | null) => Quest} */
    const build = (template, parentQuestId, assignedPeriod) => {
        const quest = createQuest({
            id: createId(),
            title: template.id,
            description: template.id,
            category: template.category,
            difficulty: template.difficulty,
            questType: template.questType,
            source: 'system',
            templateId: template.id,
            assignedPeriod,
            parentQuestId,
            required: template.required,
            createdAt: timestamp,
            quests: pool,
        });
        created.push(quest);
        remember(quest);
        return quest;
    };
    /** @type {(template: SystemQuestTemplate) => boolean} */
    const childUnlocked = (template) => {
        if (!template.required) {
            return true;
        }
        const previous = SYSTEM_QUEST_TEMPLATES.find((item) => item.nextTemplateId === template.id);
        if (!previous) {
            return true;
        }
        return findTemplate(previous.id)?.status === 'completed';
    };
    /** @type {(chapterId: string) => Quest} */
    const ensureChapter = (chapterId) => {
        const chapter = systemQuestTemplate(chapterId);
        if (!chapter || chapter.questType !== 'main') {
            throw new DomainError('not_found');
        }
        const existing = findTemplate(chapterId);
        const main = existing ?? build(chapter, null, null);
        for (const sub of SYSTEM_QUEST_TEMPLATES.filter((template) => template.parentTemplateId === chapterId)) {
            if (findTemplate(sub.id) || !childUnlocked(sub)) {
                continue;
            }
            build(sub, main.id, null);
        }
        return main;
    };
    /** @type {string | null} */
    let chapterId = STARTER_CHAPTER_ID;
    const seen = new Set();
    while (chapterId && !seen.has(chapterId)) {
        seen.add(chapterId);
        const main = ensureChapter(chapterId);
        const template = systemQuestTemplate(chapterId);
        chapterId = main.status === 'completed' ? (template?.nextTemplateId ?? null) : null;
    }
    rotate('daily', assignedDailyTemplates(now), periodKey('daily', now));
    rotate('weekly', assignedWeeklyTemplates(now), periodKey('weekly', now));
    return { created, updated };
    /**
   * @param {Extract<QuestType, 'daily' | 'weekly'>} questType
   * @param {readonly SystemQuestTemplate[]} selected
   * @param {string} period
   * @returns {void}
   */
    function rotate(questType, selected, period) {
        const selectedIds = new Set(selected.map((template) => template.id));
        for (const template of selected) {
            const existing = findTemplate(template.id);
            if (!existing) {
                build(template, null, period);
                continue;
            }
            if (existing.assignedPeriod === period && existing.archivedAt === null) {
                continue;
            }
            const next = { ...existing, assignedPeriod: period, archivedAt: null, updatedAt: timestamp };
            updated.push(next);
            remember(next);
        }
        for (const quest of [...pool]) {
            if (quest.source !== 'system' || quest.questType !== questType || !quest.templateId) {
                continue;
            }
            if (selectedIds.has(quest.templateId) || quest.archivedAt) {
                continue;
            }
            const next = { ...quest, archivedAt: timestamp, updatedAt: timestamp };
            updated.push(next);
            remember(next);
        }
    }
}
/**
 * @param {readonly Quest[]} quests
 * @param {string} templateId
 * @param {string} id
 * @param {string} timestamp
 * @returns {Quest}
 */
export function acceptSideQuestRecord(quests, templateId, id, timestamp) {
    const template = SIDE_QUEST_TEMPLATES.find((item) => item.id === templateId);
    if (!template || template.parentTemplateId) {
        throw new DomainError('not_found');
    }
    if (quests.some((quest) => quest.templateId === templateId)) {
        throw new DomainError('already_accepted');
    }
    return createQuest({
        id,
        title: template.id,
        description: template.id,
        category: template.category,
        difficulty: template.difficulty,
        questType: 'side',
        source: 'system',
        templateId: template.id,
        parentQuestId: null,
        required: false,
        createdAt: timestamp,
        quests,
    });
}
/**
 * @param {readonly Quest[]} quests
 * @param {Parameters<typeof questEntries>[1]} occurrences
 * @param {Date} now
 * @param {Readonly<Record<string, QuestText>>} [labels]
 * @returns {QuestLogSections}
 */
export function questLogSections(quests, occurrences, now, labels) {
    const active = questEntries(quests, occurrences, 'all', '', now, labels);
    return {
        story: active.filter((entry) => entry.quest.source === 'system' && entry.quest.questType === 'main'),
        dailies: active.filter((entry) => entry.quest.questType === 'daily'),
        weeklies: active.filter((entry) => entry.quest.questType === 'weekly'),
        acceptedSides: active.filter((entry) => entry.quest.source === 'system' && entry.quest.questType === 'side' && !entry.quest.parentQuestId),
        custom: active.filter((entry) => entry.quest.source === 'custom' &&
            entry.quest.questType !== 'daily' &&
            entry.quest.questType !== 'weekly'),
    };
}
/**
 * @param {readonly Quest[]} quests
 * @returns {readonly SystemQuestTemplate[]}
 */
export function availableSideTemplates(quests) {
    const taken = new Set(quests.map((quest) => quest.templateId).filter((id) => id !== null));
    return SIDE_QUEST_TEMPLATES.filter((template) => !taken.has(template.id));
}
/**
 * @param {readonly Quest[]} quests
 * @param {'active' | 'completed'} status
 * @returns {Quest[]}
 */
export function boardSideQuests(quests, status) {
    return quests.filter((quest) => quest.source === 'system' &&
        quest.questType === 'side' &&
        !quest.parentQuestId &&
        quest.status === status &&
        !quest.archivedAt);
}
/** @typedef {'available' | 'completed' | 'locked'} StoryQuestState */
/**
 * @typedef {Object} StoryObjectiveView
 * @property {string} templateId
 * @property {string | null} questId
 * @property {StoryQuestState} state
 * @property {boolean} required
 * @property {string | null} lockedBy
 * @property {boolean} recommended
 */
/**
 * @typedef {Object} StoryChapterView
 * @property {number} number
 * @property {string} templateId
 * @property {string | null} questId
 * @property {StoryQuestState} state
 * @property {number} requiredDone
 * @property {number} requiredTotal
 * @property {string | null} lockedBy
 * @property {StoryObjectiveView[]} objectives
 */
/**
 * @typedef {Object} StoryBoard
 * @property {StoryChapterView[]} chapters
 * @property {string | null} recommendedTemplateId
 */
/**
 * @param {string} templateId
 * @returns {SystemQuestTemplate | null}
 */
function previousTemplate(templateId) {
    return SYSTEM_QUEST_TEMPLATES.find((template) => template.nextTemplateId === templateId) ?? null;
}
/**
 * The story log derived from the catalog and the quests already saved.
 * Missing rows stay locked. Existing rows are never invented a second time.
 */
/**
 * @param {readonly Quest[]} quests
 * @returns {StoryBoard}
 */
export function storyBoard(quests) {
    const chapters = SYSTEM_QUEST_TEMPLATES.filter((template) => template.questType === 'main' && template.parentTemplateId === null);
    /** @type {StoryChapterView[]} */
    const views = [];
    /** @type {string | null} */
    let recommendedTemplateId = null;
    for (const [index, chapter] of chapters.entries()) {
        const row = quests.find((quest) => quest.templateId === chapter.id) ?? null;
        const previousChapter = previousTemplate(chapter.id);
        const previousRow = previousChapter
            ? (quests.find((quest) => quest.templateId === previousChapter.id) ?? null)
            : null;
        const previousComplete = !previousChapter || previousRow?.status === 'completed';
        // Later chapters stay locked until the previous main quest is completed.
        /** @type {StoryQuestState} */
        const state = !previousComplete
            ? 'locked'
            : !row
                ? 'locked'
                : row.status === 'completed'
                    ? 'completed'
                    : 'available';
        const objectives = SYSTEM_QUEST_TEMPLATES.filter((template) => template.parentTemplateId === chapter.id).map((template) => {
            const quest = quests.find((item) => item.templateId === template.id) ?? null;
            /** @type {StoryQuestState} */
            let objectiveState = !quest
                ? 'locked'
                : quest.status === 'completed'
                    ? 'completed'
                    : 'available';
            if (state === 'locked' && objectiveState === 'available') {
                objectiveState = 'locked';
            }
            const previous = previousTemplate(template.id);
            return {
                templateId: template.id,
                questId: quest?.id ?? null,
                state: objectiveState,
                required: template.required,
                lockedBy: objectiveState === 'locked'
                    ? state === 'locked'
                        ? (previousChapter?.id ?? chapter.id)
                        : (previous?.id ?? chapter.id)
                    : null,
                recommended: false,
            };
        });
        const required = objectives.filter((objective) => objective.required);
        views.push({
            number: index + 1,
            templateId: chapter.id,
            questId: row?.id ?? null,
            state,
            requiredDone: required.filter((objective) => objective.state === 'completed').length,
            requiredTotal: required.length,
            lockedBy: state === 'locked' ? (previousChapter?.id ?? null) : null,
            objectives,
        });
        if (recommendedTemplateId || state === 'locked' || state === 'completed') {
            continue;
        }
        const nextRequired = required.find((objective) => objective.state !== 'completed');
        if (nextRequired?.state === 'available') {
            recommendedTemplateId = nextRequired.templateId;
        }
        else if (!nextRequired && state === 'available') {
            recommendedTemplateId = chapter.id;
        }
    }
    return {
        chapters: views.map((chapter) => ({
            ...chapter,
            objectives: chapter.objectives.map((objective) => ({
                ...objective,
                recommended: objective.templateId === recommendedTemplateId,
            })),
        })),
        recommendedTemplateId,
    };
}
export { localDateKey };
