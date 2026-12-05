/** @import { CharacterClassId, QuestCategory, QuestDifficulty, QuestType } from '../../types.js' */
/**
 * A system quest template is data. Rewards come from the difficulty table.
 * Titles and descriptions live in the locale catalogs, keyed by `id`.
 */
/**
 * @typedef {Object} SystemQuestTemplate
 * @property {string} id
 * @property {QuestType} questType
 * @property {QuestCategory} category
 * @property {QuestDifficulty} difficulty
 * @property {string | null} parentTemplateId
 * @property {boolean} required
 * @property {string | null} nextTemplateId
 * @property {readonly CharacterClassId[]} affinity
 */
