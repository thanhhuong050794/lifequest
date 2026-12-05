/** @import { Character, Player, Quest, QuestCategory, QuestCompletion, QuestDifficulty, QuestOccurrence, QuestRecurrence, QuestSource, QuestType } from '../types.js' */
import { applyExperience } from './levelService.js';
import { passiveExperienceShares } from './passiveService.js';
import { SYSTEM_QUEST_TEMPLATES } from '../catalog/systemQuests/index.js';
import { isCalendarDate, periodKey } from './recurrence.js';
import { rewardForDifficulty } from './rewardService.js';
import { DomainError } from '../errors.js';
/**
 * @typedef {Object} QuestDraft
 * @property {string} title
 * @property {string} description
 * @property {QuestCategory} category
 * @property {QuestDifficulty} difficulty
 * @property {QuestType} questType
 * @property {string | null} parentQuestId
 * @property {string | null} dueOn
 * @property {boolean} required
 */
/**
 * @typedef {Object} CreateQuestInput
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {QuestCategory} category
 * @property {QuestDifficulty} difficulty
 * @property {string} createdAt
 * @property {QuestType} [questType]
 * @property {QuestSource} [source]
 * @property {string | null} [templateId]
 * @property {string | null} [assignedPeriod]
 * @property {string | null} [parentQuestId]
 * @property {string | null} [dueOn]
 * @property {boolean} [required]
 * @property {readonly Quest[]} [quests]
 */
/**
 * @typedef {Object} QuestCompletionInput
 * @property {Quest} quest
 * @property {Player} player
 * @property {Character} character
 * @property {string} completionId
 * @property {string} completedAt
 * @property {readonly string[]} unlockedAchievementIds
 * @property {number} questsCompletedBefore
 * @property {readonly Quest[]} [quests]
 * @property {QuestOccurrence | null} [occurrence]
 * @property {Readonly<Record<string, number>>} [skillLevels]
 * @property {readonly QuestOccurrence[]} [occurrences]
 */
/**
 * @typedef {Object} QuestCompletionResult
 * @property {Quest} quest
 * @property {QuestOccurrence | null} occurrence
 * @property {Player} player
 * @property {Character} character
 * @property {QuestCompletion} completion
 * @property {number} levelsGained
 */
/**
 * @typedef {Object} MainQuestProgress
 * @property {number} requiredTotal
 * @property {number} requiredDone
 * @property {number} optionalTotal
 * @property {number} optionalDone
 * @property {number} ratio
 */
/** @typedef {'all' | 'today' | 'main' | 'side' | 'weekly' | 'completed'} QuestListFilter */
/**
 * @typedef {Object} QuestEntry
 * @property {Quest} quest
 * @property {QuestOccurrence | null} occurrence
 */
/**
 * @param {QuestType} questType
 * @returns {QuestRecurrence}
 */
export function recurrenceForType(questType) {
    if (questType === 'daily') {
        return 'daily';
    }
    if (questType === 'weekly') {
        return 'weekly';
    }
    return 'none';
}
/**
 * @param {number} experience
 * @param {number} gold
 * @returns {void}
 */
function assertReward(experience, gold) {
    if (!Number.isInteger(experience) || experience < 0 || !Number.isInteger(gold) || gold < 0) {
        throw new DomainError('reward_invalid');
    }
}
/**
 * @param {QuestDraft} draft
 * @param {string | null} selfId
 * @param {readonly Quest[]} quests
 * @returns {void}
 */
function assertRelationships(draft, selfId, quests) {
    const parentId = draft.parentQuestId;
    if (draft.questType === 'main' && parentId) {
        throw new DomainError('nested_main');
    }
    if (draft.questType !== 'side' && parentId) {
        throw new DomainError('parent_invalid');
    }
    if (parentId) {
        if (parentId === selfId) {
            throw new DomainError('parent_cycle');
        }
        const parent = quests.find((quest) => quest.id === parentId);
        if (!parent || parent.archivedAt || parent.questType !== 'main' || parent.parentQuestId) {
            throw new DomainError(parent?.parentQuestId ? 'nested_main' : 'parent_invalid');
        }
    }
    if (selfId && draft.questType !== 'main') {
        const hasChild = quests.some((quest) => quest.parentQuestId === selfId);
        if (hasChild) {
            throw new DomainError('nested_main');
        }
    }
}
/**
 * @param {QuestDraft} draft
 * @param {string | null} selfId
 * @param {readonly Quest[]} quests
 * @returns {QuestDraft}
 */
function assertDraft(draft, selfId, quests) {
    const title = draft.title.trim();
    if (title.length === 0) {
        throw new DomainError('title_required');
    }
    if (draft.dueOn !== null && !isCalendarDate(draft.dueOn)) {
        throw new DomainError('due_invalid');
    }
    const recurrence = recurrenceForType(draft.questType);
    if ((draft.questType === 'daily' && recurrence !== 'daily') ||
        (draft.questType === 'weekly' && recurrence !== 'weekly') ||
        ((draft.questType === 'main' || draft.questType === 'side') && recurrence !== 'none')) {
        throw new DomainError('recurrence_invalid');
    }
    assertRelationships(draft, selfId, quests);
    const reward = rewardForDifficulty(draft.difficulty);
    assertReward(reward.experience, reward.gold);
    return {
        ...draft,
        title,
        description: draft.description.trim(),
        dueOn: draft.dueOn,
        parentQuestId: draft.parentQuestId,
        required: draft.parentQuestId ? draft.required : false,
    };
}
/**
 * @param {CreateQuestInput} input
 * @returns {Quest}
 */
export function createQuest(input) {
    const draft = assertDraft({
        title: input.title,
        description: input.description,
        category: input.category,
        difficulty: input.difficulty,
        questType: input.questType ?? 'side',
        parentQuestId: input.parentQuestId ?? null,
        dueOn: input.dueOn ?? null,
        required: input.required ?? Boolean(input.parentQuestId),
    }, null, input.quests ?? []);
    const source = input.source ?? 'custom';
    const templateId = input.templateId ?? null;
    if ((source === 'system') !== (templateId !== null)) {
        throw new DomainError('template_invalid');
    }
    const reward = rewardForDifficulty(draft.difficulty);
    return {
        id: input.id,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        questType: draft.questType,
        source,
        templateId,
        assignedPeriod: input.assignedPeriod ?? null,
        difficulty: draft.difficulty,
        status: 'active',
        parentQuestId: draft.parentQuestId,
        dueOn: draft.dueOn,
        recurrence: recurrenceForType(draft.questType),
        required: draft.required,
        experienceReward: reward.experience,
        goldReward: reward.gold,
        createdAt: input.createdAt,
        updatedAt: input.createdAt,
        completedAt: null,
        archivedAt: null,
    };
}
/**
 * @param {Quest} quest
 * @param {QuestDraft} draft
 * @param {readonly Quest[]} quests
 * @param {string} editedAt
 * @param {boolean} hasHistory
 * @returns {Quest}
 */
export function editQuest(quest, draft, quests, editedAt, hasHistory) {
    if (quest.source === 'system' || quest.status !== 'active' || quest.archivedAt) {
        throw new DomainError('not_editable');
    }
    const next = assertDraft(draft, quest.id, quests);
    if (hasHistory && next.questType !== quest.questType) {
        throw new DomainError('not_editable');
    }
    const reward = rewardForDifficulty(next.difficulty);
    assertReward(reward.experience, reward.gold);
    return {
        ...quest,
        title: next.title,
        description: next.description,
        category: next.category,
        questType: next.questType,
        difficulty: next.difficulty,
        parentQuestId: next.parentQuestId,
        dueOn: next.dueOn,
        recurrence: recurrenceForType(next.questType),
        required: next.required,
        experienceReward: reward.experience,
        goldReward: reward.gold,
        updatedAt: editedAt,
    };
}
/**
 * @param {Quest} quest
 * @param {string} archivedAt
 * @returns {Quest}
 */
export function archiveQuestRecord(quest, archivedAt) {
    if (quest.source === 'system' || quest.archivedAt || quest.status === 'completed') {
        throw new DomainError('not_editable');
    }
    return { ...quest, archivedAt, updatedAt: archivedAt };
}
/**
 * @param {Quest} quest
 * @param {readonly Quest[]} quests
 * @param {number} completionCount
 * @returns {boolean}
 */
export function canDeleteQuest(quest, quests, completionCount) {
    if (quest.source === 'system' || quest.status !== 'active' || quest.archivedAt || completionCount > 0) {
        return false;
    }
    return !quests.some((item) => item.parentQuestId === quest.id);
}
/**
 * @param {string} questId
 * @param {readonly Quest[]} quests
 * @returns {Quest[]}
 */
export function childQuests(questId, quests) {
    return quests.filter((quest) => quest.parentQuestId === questId && !quest.archivedAt);
}
/**
 * @param {Quest} quest
 */
function catalogChildren(quest) {
    if (quest.source !== 'system' || !quest.templateId) {
        return [];
    }
    return SYSTEM_QUEST_TEMPLATES.filter((template) => template.parentTemplateId === quest.templateId);
}
/**
 * @param {Quest} quest
 * @param {readonly Quest[]} quests
 * @returns {MainQuestProgress}
 */
export function mainQuestProgress(quest, quests) {
    const catalog = catalogChildren(quest);
    if (catalog.length > 0) {
        const required = catalog.filter((template) => template.required);
        const optional = catalog.filter((template) => !template.required);
        /** @param {string} templateId */
        const done = (templateId) => quests.some((item) => item.templateId === templateId && item.status === 'completed');
        const requiredDone = required.filter((template) => done(template.id)).length;
        const optionalDone = optional.filter((template) => done(template.id)).length;
        return {
            requiredTotal: required.length,
            requiredDone,
            optionalTotal: optional.length,
            optionalDone,
            ratio: required.length === 0 ? (quest.status === 'completed' ? 1 : 0) : requiredDone / required.length,
        };
    }
    const children = childQuests(quest.id, quests);
    const required = children.filter((child) => child.required);
    const optional = children.filter((child) => !child.required);
    const requiredDone = required.filter((child) => child.status === 'completed').length;
    const optionalDone = optional.filter((child) => child.status === 'completed').length;
    const ratio = required.length === 0
        ? quest.status === 'completed'
            ? 1
            : 0
        : requiredDone / required.length;
    return {
        requiredTotal: required.length,
        requiredDone,
        optionalTotal: optional.length,
        optionalDone,
        ratio,
    };
}
/**
 * @param {Quest} quest
 * @param {readonly Quest[]} quests
 * @returns {boolean}
 */
export function requiredSubquestsOpen(quest, quests) {
    if (quest.questType !== 'main') {
        return false;
    }
    const catalog = catalogChildren(quest);
    if (catalog.length > 0) {
        return catalog.some((template) => {
            if (!template.required) {
                return false;
            }
            const child = quests.find((item) => item.templateId === template.id);
            return !child || child.status !== 'completed';
        });
    }
    return childQuests(quest.id, quests).some((child) => child.required && child.status !== 'completed');
}
/**
 * @param {QuestCompletionInput} input
 * @returns {QuestCompletionResult}
 */
export function resolveQuestCompletion(input) {
    if (input.quest.archivedAt) {
        throw new DomainError('not_active');
    }
    const recurring = input.quest.recurrence !== 'none';
    let occurrence = input.occurrence ?? null;
    let experience = input.quest.experienceReward;
    let gold = input.quest.goldReward;
    if (recurring) {
        if (!occurrence || occurrence.questId !== input.quest.id || occurrence.status !== 'active') {
            throw new DomainError('already_complete');
        }
        experience = occurrence.experienceReward;
        gold = occurrence.goldReward;
    }
    else if (input.quest.status !== 'active') {
        throw new DomainError('already_complete');
    }
    else if (requiredSubquestsOpen(input.quest, input.quests ?? [])) {
        throw new DomainError('required_open');
    }
    const bonusLines = passiveExperienceShares({
        baseExperience: experience,
        quest: input.quest,
        skillLevels: input.skillLevels ?? {},
        occurrences: input.occurrences ?? [],
        quests: input.quests ?? [],
        completedAt: new Date(input.completedAt),
    });
    const bonus = bonusLines.reduce((total, line) => total + line.experience, 0);
    const awarded = experience + bonus;
    assertReward(awarded, gold);
    const completedAt = input.completedAt;
    const progress = applyExperience(input.character, awarded);
    /** @type {Player} */
    const player = {
        ...input.player,
        gold: input.player.gold + gold,
        lifetimeGoldEarned: input.player.lifetimeGoldEarned + gold,
        updatedAt: completedAt,
    };
    /** @type {Character} */
    const character = {
        ...input.character,
        level: progress.level,
        experience: progress.experience,
        unspentStatPoints: progress.unspentStatPoints,
        unspentSkillPoints: progress.unspentSkillPoints,
        updatedAt: completedAt,
    };
    /** @type {Quest} */
    const quest = recurring
        ? input.quest
        : { ...input.quest, status: 'completed', completedAt, updatedAt: completedAt };
    if (recurring && occurrence) {
        occurrence = { ...occurrence, status: 'completed', completedAt };
    }
    /** @type {QuestCompletion} */
    const completion = {
        id: input.completionId,
        questId: input.quest.id,
        playerId: input.player.id,
        occurrenceId: occurrence?.id ?? null,
        baseExperience: experience,
        bonusExperience: bonus,
        bonusLines,
        experienceAwarded: awarded,
        goldAwarded: gold,
        completedAt,
        recordedQuestType: input.quest.questType,
        recordedCategory: input.quest.category,
        recordedPeriodKey: occurrence?.periodKey ?? null,
    };
    return {
        quest,
        occurrence,
        player,
        character,
        completion,
        levelsGained: progress.levelsGained,
    };
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Date} now
 * @param {() => string} createId
 * @returns {QuestOccurrence[]}
 */
export function planOccurrences(quests, occurrences, now, createId) {
    const known = new Set(occurrences.map((occurrence) => `${occurrence.questId}:${occurrence.periodKey}`));
    const createdAt = now.toISOString();
    /** @type {QuestOccurrence[]} */
    const planned = [];
    for (const quest of quests) {
        if (quest.recurrence === 'none' || quest.archivedAt || quest.status !== 'active') {
            continue;
        }
        const key = periodKey(quest.recurrence, now);
        const identity = `${quest.id}:${key}`;
        if (known.has(identity)) {
            continue;
        }
        known.add(identity);
        planned.push({
            id: createId(),
            questId: quest.id,
            periodKey: key,
            status: 'active',
            experienceReward: quest.experienceReward,
            goldReward: quest.goldReward,
            createdAt,
            completedAt: null,
        });
    }
    return planned;
}
/**
 * @typedef {Object} QuestText
 * @property {string} title
 * @property {string} description
 */
/**
 * @param {Quest} quest
 * @param {string} query
 * @param {Readonly<Record<string, QuestText>>} [labels]
 * @returns {boolean}
 */
function matchesQuery(quest, query, labels) {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
        return true;
    }
    const text = quest.templateId ? labels?.[quest.templateId] : undefined;
    const title = text?.title ?? quest.title;
    const description = text?.description ?? quest.description;
    return title.toLowerCase().includes(needle) || description.toLowerCase().includes(needle);
}
/** System dailies and weeklies stay in the log only during the period they were assigned. */
/**
 * @param {Quest} quest
 * @param {Date} now
 * @returns {boolean}
 */
export function isAssignedNow(quest, now) {
    if (quest.source !== 'system') {
        return true;
    }
    if (quest.questType === 'daily') {
        return quest.assignedPeriod === periodKey('daily', now);
    }
    if (quest.questType === 'weekly') {
        return quest.assignedPeriod === periodKey('weekly', now);
    }
    return true;
}
/**
 * @param {Quest} quest
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {Date} now
 * @returns {QuestOccurrence | null}
 */
function currentOccurrence(quest, occurrences, now) {
    if (quest.recurrence === 'none') {
        return null;
    }
    const key = periodKey(quest.recurrence, now);
    return occurrences.find((occurrence) => occurrence.questId === quest.id && occurrence.periodKey === key) ?? null;
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {QuestListFilter} filter
 * @param {string} query
 * @param {Date} now
 * @param {Readonly<Record<string, QuestText>>} [labels]
 * @returns {QuestEntry[]}
 */
export function questEntries(quests, occurrences, filter, query, now, labels) {
    const today = localToday(now);
    const visible = quests.filter((quest) => matchesQuery(quest, query, labels));
    if (filter === 'completed') {
        const oneTime = visible
            .filter((quest) => quest.recurrence === 'none' && quest.status === 'completed')
            .map((quest) => ({ quest, occurrence: null }));
        const recurring = occurrences
            .filter((occurrence) => occurrence.status === 'completed')
            .flatMap((occurrence) => {
            /** @type {Quest|undefined} */
            const quest = visible.find((item) => item.id === occurrence.questId);
            return quest ? [{ quest, occurrence }] : [];
        });
        return [...oneTime, ...recurring].sort((left, right) => {
            const leftTime = left.occurrence?.completedAt ?? left.quest.completedAt ?? '';
            const rightTime = right.occurrence?.completedAt ?? right.quest.completedAt ?? '';
            return rightTime.localeCompare(leftTime);
        });
    }
    return visible
        .filter((quest) => quest.status === 'active' && !quest.archivedAt && isAssignedNow(quest, now))
        .filter((quest) => {
        if (filter === 'main') {
            return quest.questType === 'main';
        }
        if (filter === 'side') {
            return quest.questType === 'side';
        }
        if (filter === 'weekly') {
            return quest.questType === 'weekly';
        }
        if (filter === 'today') {
            return quest.questType === 'daily' || (quest.recurrence === 'none' && quest.dueOn === today);
        }
        return true;
    })
        .map((quest) => ({ quest, occurrence: currentOccurrence(quest, occurrences, now) }));
}
/**
 * @param {Date} now
 * @returns {string}
 */
function localToday(now) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
/**
 * @param {readonly Quest[]} quests
 * @param {readonly QuestOccurrence[]} occurrences
 * @param {number} limit
 * @returns {QuestEntry[]}
 */
export function recentCompletions(quests, occurrences, limit) {
    return questEntries(quests, occurrences, 'completed', '', new Date()).slice(0, limit);
}
