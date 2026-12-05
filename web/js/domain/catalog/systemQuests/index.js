/** @typedef {import('./types.js').SystemQuestTemplate} SystemQuestTemplate */
import { systemQuestTemplateSchema } from '../../schemas.js';
import { DAILY_QUESTS } from './dailyQuests.js';
import { MAIN_QUESTS, STARTER_CHAPTER_ID } from './mainQuests.js';
import { SIDE_QUESTS } from './sideQuests.js';
import { WEEKLY_QUESTS } from './weeklyQuests.js';
/**
 * @param {string} name
 * @param {readonly SystemQuestTemplate[]} templates
 * @param {number} minimum
 * @returns {readonly SystemQuestTemplate[]}
 */
function parseCatalog(name, templates, minimum) {
    if (!Array.isArray(templates))
        throw new Error(`${name} must be an array.`);
    /** @type {SystemQuestTemplate[]} */
    const parsed = templates.map(template => systemQuestTemplateSchema.parse(template));
    if (parsed.length < minimum) {
        throw new Error(`${name} needs at least ${minimum} templates.`);
    }
    return parsed;
}
export const MAIN_QUEST_TEMPLATES = parseCatalog('Main quests', MAIN_QUESTS, 2);
export const DAILY_QUEST_TEMPLATES = parseCatalog('Daily quests', DAILY_QUESTS, 3);
export const WEEKLY_QUEST_TEMPLATES = parseCatalog('Weekly quests', WEEKLY_QUESTS, 3);
export const SIDE_QUEST_TEMPLATES = parseCatalog('Side quests', SIDE_QUESTS, 10);
/** @type {readonly SystemQuestTemplate[]} */
export const SYSTEM_QUEST_TEMPLATES = [
    ...MAIN_QUEST_TEMPLATES,
    ...DAILY_QUEST_TEMPLATES,
    ...WEEKLY_QUEST_TEMPLATES,
    ...SIDE_QUEST_TEMPLATES,
];
const ids = new Set();
for (const template of SYSTEM_QUEST_TEMPLATES) {
    if (ids.has(template.id)) {
        throw new Error(`Duplicate system quest template ${template.id}.`);
    }
    ids.add(template.id);
}
for (const template of SYSTEM_QUEST_TEMPLATES) {
    if (template.parentTemplateId && !ids.has(template.parentTemplateId)) {
        throw new Error(`Missing parent template ${template.parentTemplateId}.`);
    }
    if (template.nextTemplateId && !ids.has(template.nextTemplateId)) {
        throw new Error(`Missing next template ${template.nextTemplateId}.`);
    }
}
/**
 * @param {string} id
 * @returns {SystemQuestTemplate | null}
 */
export function systemQuestTemplate(id) {
    return SYSTEM_QUEST_TEMPLATES.find((template) => template.id === id) ?? null;
}
export { STARTER_CHAPTER_ID };
