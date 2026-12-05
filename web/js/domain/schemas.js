/**
 * Dependency-free validation at the catalog/repository boundary.
 * Parsers return fresh objects, strip unknown keys and normalize ISO timestamps,
 * matching src/domain/schemas.ts. No coercion or SDK values enter the domain.
 * Schema objects retain parse/safeParse for the existing repository contract.
 */
import { ACHIEVEMENT_CATEGORIES, AVATAR_IDS, CHARACTER_CLASS_IDS, EQUIPMENT_SLOTS, ITEM_RARITIES, QUEST_CATEGORIES, QUEST_DIFFICULTIES, QUEST_RECURRENCES, QUEST_SOURCES, QUEST_STATUSES, QUEST_TYPES, SKILL_CATEGORIES, STAT_KEYS, STORED_CLASS_IDS, } from './types.js';
import { isCalendarDate } from './services/recurrence.js';
/** @import { CharacterStats, StatKey, MilestoneRequirement } from './types.js' */
/** @typedef {{path: (string|number)[], code: string, message: string}} ValidationIssue */
/** @template T @typedef {{parse(value: unknown): T, safeParse(value: unknown): {success: true, data: T}|{success: false, error: ValidationError}}} Schema */
/** @template T @typedef {(value: unknown, path: (string|number)[], issues: ValidationIssue[]) => T} Reader */
export class ValidationError extends Error {
    /** @param {ValidationIssue[]} issues */
    constructor(issues) {
        super(issues.map(issue => `${issue.path.join('.') || 'value'}: ${issue.message}`).join('; '));
        this.name = 'ValidationError';
        this.kind = 'validation';
        this.code = 'validation_failed';
        this.issues = issues;
    }
}
/** @param {ValidationIssue[]} issues @param {(string|number)[]} path @param {string} message @param {string} [code] */
function issue(issues, path, message, code = 'invalid_type') {
    issues.push({ path: [...path], code, message });
}
/** @template T @param {Reader<T>} read @returns {Schema<T>} */
function schema(read) {
    return {
        parse(value) {
            /** @type {ValidationIssue[]} */
            const issues = [];
            const parsed = read(value, [], issues);
            if (issues.length)
                throw new ValidationError(issues);
            return parsed;
        },
        safeParse(value) {
            try {
                return { success: true, data: this.parse(value) };
            }
            catch (error) {
                if (!(error instanceof ValidationError))
                    throw error;
                return { success: false, error };
            }
        },
    };
}
/** @param {number} [min] @returns {Reader<string>} */
const text = (min = 0) => (value, path, issues) => {
    if (typeof value !== 'string')
        issue(issues, path, 'Expected string');
    else if (value.length < min)
        issue(issues, path, `Expected at least ${min} characters`, 'too_small');
    return /** @type {string} */ (value);
};
/** @param {number} [min] @returns {Reader<number>} */
const integer = (min = 0) => (value, path, issues) => {
    if (!Number.isSafeInteger(value))
        issue(issues, path, 'Expected safe integer');
    else if (/** @type {number} */ (value) < min)
        issue(issues, path, `Expected integer >= ${min}`, 'too_small');
    return /** @type {number} */ (value);
};
/** @type {Reader<boolean>} */
const boolean = (value, path, issues) => {
    if (typeof value !== 'boolean')
        issue(issues, path, 'Expected boolean');
    return /** @type {boolean} */ (value);
};
/** @template {string} T @param {readonly T[]} values @returns {Reader<T>} */
const enumeration = values => (value, path, issues) => {
    if (!values.includes(/** @type {T} */ (value)))
        issue(issues, path, `Expected one of ${values.join(', ')}`, 'invalid_value');
    return /** @type {T} */ (value);
};
/** @template T @param {Reader<T>} read @returns {Reader<T|null>} */
const nullable = read => (value, path, issues) => value === null ? null : read(value, path, issues);
/** @template T @param {Reader<T>} read @param {number} [min] @returns {Reader<T[]>} */
const array = (read, min = 0) => (value, path, issues) => {
    if (!Array.isArray(value)) {
        issue(issues, path, 'Expected array');
        return [];
    }
    if (value.length < min)
        issue(issues, path, `Expected at least ${min} entries`, 'too_small');
    return Array.from(value, (entry, index) => read(entry, [...path, index], issues));
};
/** @template {Record<string, Reader<unknown>>} S @param {S} shape @returns {Reader<{[K in keyof S]: ReturnType<S[K]>}>} */
const object = shape => (value, path, issues) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        issue(issues, path, 'Expected object');
        return /** @type {{[K in keyof S]: ReturnType<S[K]>}} */ ({});
    }
    const row = /** @type {Record<string, unknown>} */ (value);
    return /** @type {{[K in keyof S]: ReturnType<S[K]>}} */ (Object.fromEntries(Object.entries(shape).map(([key, read]) => [key, read(row[key], [...path, key], issues)])));
};
/** ISO with Z or a colon-separated offset; impossible dates never normalize silently. @type {Reader<string>} */
const isoTimestamp = (value, path, issues) => {
    const match = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (match) {
        const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
        const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
        const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        const time = new Date(/** @type {string} */ (value));
        if (day > 0 && day <= (days[month - 1] ?? 0) && Number.isFinite(time.getTime()))
            return time.toISOString();
    }
    issue(issues, path, 'Expected ISO timestamp with timezone', 'invalid_format');
    return /** @type {string} */ (value);
};
/** @type {Reader<string>} */
const calendarDate = (value, path, issues) => {
    if (typeof value !== 'string' || !isCalendarDate(value))
        issue(issues, path, 'Expected calendar date YYYY-MM-DD', 'custom');
    return /** @type {string} */ (value);
};
const stats = object({strength: integer(), vitality: integer(), intelligence: integer(), agility: integer(), wisdom: integer()});
export const characterStatsSchema = schema(stats);
/** @type {Reader<readonly [StatKey, StatKey]>} */
const primaryStats = (value, path, issues) => {
    const result = array(enumeration(STAT_KEYS))(value, path, issues);
    if (Array.isArray(value) && value.length !== 2)
        issue(issues, path, 'Expected two primary stats', 'invalid_value');
    return [result[0], result[1]];
};
export const characterClassSchema = schema(object({ id: enumeration(CHARACTER_CLASS_IDS), primaryStats, skillId: text(1) }));
export const playerSchema = schema(object({
    id: text(1), displayName: text(1), gold: integer(), lifetimeGoldEarned: integer(),
    onboardingCompleted: boolean, createdAt: isoTimestamp, updatedAt: isoTimestamp,
}));
export const characterSchema = schema(object({
    id: text(1), playerId: text(1), name: text(1), classId: nullable(enumeration(STORED_CLASS_IDS)),
    avatarId: nullable(enumeration(AVATAR_IDS)), level: integer(1), experience: integer(),
    unspentStatPoints: integer(), unspentSkillPoints: integer(), stats,
    createdAt: isoTimestamp, updatedAt: isoTimestamp,
}));
export const questSchema = schema(object({
    id: text(1), title: text(1), description: text(), category: enumeration(QUEST_CATEGORIES),
    questType: enumeration(QUEST_TYPES), source: enumeration(QUEST_SOURCES),
    templateId: nullable(text(1)), assignedPeriod: nullable(text(1)), difficulty: enumeration(QUEST_DIFFICULTIES),
    status: enumeration(QUEST_STATUSES), parentQuestId: nullable(text(1)), dueOn: nullable(calendarDate),
    recurrence: enumeration(QUEST_RECURRENCES), required: boolean,
    experienceReward: integer(), goldReward: integer(), createdAt: isoTimestamp, updatedAt: isoTimestamp,
    completedAt: nullable(isoTimestamp), archivedAt: nullable(isoTimestamp),
}));
export const questOccurrenceSchema = schema(object({
    id: text(1), questId: text(1), periodKey: text(1), status: enumeration(QUEST_STATUSES),
    experienceReward: integer(), goldReward: integer(), createdAt: isoTimestamp, completedAt: nullable(isoTimestamp),
}));
const passiveShare = object({ skillId: text(1), experience: integer() });
export const passiveExperienceShareSchema = schema(passiveShare);
const completion = object({
    id: text(1), questId: text(1), playerId: text(1), occurrenceId: nullable(text(1)),
    baseExperience: integer(), bonusExperience: integer(), bonusLines: array(passiveShare),
    experienceAwarded: integer(), goldAwarded: integer(), completedAt: isoTimestamp,
    recordedQuestType: nullable(enumeration(QUEST_TYPES)), recordedCategory: nullable(enumeration(QUEST_CATEGORIES)),
    recordedPeriodKey: nullable(text(1)),
});
export const questCompletionSchema = schema((value, path, issues) => {
    const before = issues.length;
    const parsed = completion(value, path, issues);
    if (issues.length === before) {
        if (parsed.baseExperience + parsed.bonusExperience !== parsed.experienceAwarded) {
            issue(issues, [...path, 'experienceAwarded'], 'awarded experience must equal base plus bonus', 'custom');
        }
        if (parsed.bonusLines.reduce((total, line) => total + line.experience, 0) !== parsed.bonusExperience) {
            issue(issues, [...path, 'bonusExperience'], 'bonus experience must equal the stored skill shares', 'custom');
        }
    }
    return parsed;
});
export const itemSchema = schema(object({
    id: text(1), name: text(1), description: text(), rarity: enumeration(ITEM_RARITIES),
    slot: nullable(enumeration(EQUIPMENT_SLOTS)), statBonuses: stats, goldValue: integer(),
}));
export const inventoryEntrySchema = schema(object({ id: text(1), playerId: text(1), itemId: text(1), quantity: integer(1), acquiredAt: isoTimestamp }));
export const equipmentSchema = schema(object({ playerId: text(1), weaponItemId: nullable(text(1)), armorItemId: nullable(text(1)), accessoryItemId: nullable(text(1)) }));
export const skillSchema = schema(object({
    id: text(1), classId: enumeration(CHARACTER_CLASS_IDS), category: enumeration(SKILL_CATEGORIES),
    maxLevel: integer(1), gridX: integer(-Infinity), gridY: integer(-Infinity), requiredLevel: nullable(integer(1)),
    requiresSkillId: nullable(text(1)), statKey: nullable(enumeration(STAT_KEYS)), statPerRank: integer(),
}));
export const characterSkillSchema = schema(object({ characterId: text(1), skillId: text(1), level: integer(1), unlockedAt: isoTimestamp }));
const requirementShapes = {
    quests_completed: { count: integer(1) }, quest_type_completed: { questType: enumeration(QUEST_TYPES), count: integer(1) },
    category_completed: { category: enumeration(QUEST_CATEGORIES), count: integer(1) }, level_reached: { level: integer(1) },
    points_spent: { count: integer(1) }, skills_unlocked: { count: integer(1) }, daily_streak: { days: integer(1) },
    weekly_streak: { weeks: integer(1) }, exploration_completed: { count: integer(1) }, exploration_distinct: { count: integer(1) },
    items_owned: { count: integer(1) }, slots_equipped: { count: integer(1) }, gold_earned: { amount: integer(1) },
};
/** @type {Reader<MilestoneRequirement>} */
const requirement = (value, path, issues) => {
    const row = /** @type {Record<string, unknown>|null} */ (value);
    const type = row && typeof row === 'object' && typeof row.type === 'string' ? row.type : '';
    const shape = Object.hasOwn(requirementShapes, type) && requirementShapes[/** @type {keyof typeof requirementShapes} */ (type)];
    if (!shape) {
        issue(issues, [...path, 'type'], 'Unknown milestone requirement', 'invalid_union');
        return /** @type {MilestoneRequirement} */ ({});
    }
    return /** @type {MilestoneRequirement} */ (object({ type: enumeration([type]), ...shape })(value, path, issues));
};
export const milestoneRequirementSchema = schema(requirement);
const milestone = object({ id: text(1), requirement, reward: object({ gold: integer(), experience: integer() }) });
export const achievementMilestoneSchema = schema(milestone);
export const achievementSchema = schema(object({ id: text(1), category: enumeration(ACHIEVEMENT_CATEGORIES), icon: text(1), milestones: array(milestone, 1) }));
export const unlockedAchievementSchema = schema(object({ playerId: text(1), achievementId: text(1), milestoneId: text(1), unlockedAt: isoTimestamp, goldAwarded: integer(), experienceAwarded: integer() }));
export const achievementStreakSchema = schema(object({ playerId: text(1), dailyStreak: integer(), dailyLastPeriod: nullable(text(1)), weeklyStreak: integer(), weeklyLastPeriod: nullable(text(1)) }));
// Catalog boundaries formerly local to items.ts and systemQuests/index.ts.
export const equipmentDefinitionSchema = schema(object({ id: text(1), slot: enumeration(EQUIPMENT_SLOTS), rarity: enumeration(ITEM_RARITIES), price: integer(1), statBonuses: stats }));
export const systemQuestTemplateSchema = schema(object({
    id: text(1), questType: enumeration(QUEST_TYPES), category: enumeration(QUEST_CATEGORIES), difficulty: enumeration(QUEST_DIFFICULTIES),
    parentTemplateId: nullable(text(1)), required: boolean, nextTemplateId: nullable(text(1)), affinity: array(enumeration(CHARACTER_CLASS_IDS)),
}));
/** @param {unknown} value @returns {import('./types.js').Player} */
export function parsePlayer(value) { return playerSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Character} */
export function parseCharacter(value) { return characterSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Quest} */
export function parseQuest(value) { return questSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').QuestOccurrence} */
export function parseQuestOccurrence(value) { return questOccurrenceSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').QuestCompletion} */
export function parseQuestCompletion(value) { return questCompletionSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Item} */
export function parseItem(value) { return itemSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').InventoryEntry} */
export function parseInventoryEntry(value) { return inventoryEntrySchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Equipment} */
export function parseEquipment(value) { return equipmentSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').CharacterClass} */
export function parseCharacterClass(value) { return characterClassSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Skill} */
export function parseSkill(value) { return skillSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').Achievement} */
export function parseAchievement(value) { return achievementSchema.parse(value); }
/** @param {unknown} value @returns {import('./types.js').UnlockedAchievement} */
export function parseUnlockedAchievement(value) { return unlockedAchievementSchema.parse(value); }
