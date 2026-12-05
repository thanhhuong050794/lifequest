/** @import { CharacterClass, CharacterClassId } from '../types.js' */
import { DomainError } from '../errors.js';
import { parseCharacterClass } from '../schemas.js';
/** @type {readonly CharacterClass[]} */
const CHARACTER_CLASS_CATALOG = [
    {
        id: 'warrior',
        primaryStats: ['strength', 'vitality'],
        skillId: 'warrior_core',
    },
    {
        id: 'mage',
        primaryStats: ['intelligence', 'wisdom'],
        skillId: 'mage_core',
    },
    {
        id: 'assassin',
        primaryStats: ['agility', 'strength'],
        skillId: 'assassin_core',
    },
    {
        id: 'ranger',
        primaryStats: ['agility', 'wisdom'],
        skillId: 'ranger_core',
    },
];
/** @type {readonly CharacterClass[]} */
export const CHARACTER_CLASSES = CHARACTER_CLASS_CATALOG.map((entry) => parseCharacterClass(entry));
/**
 * @param {CharacterClassId} classId
 * @returns {CharacterClass}
 */
export function getCharacterClass(classId) {
    const match = CHARACTER_CLASSES.find((entry) => entry.id === classId);
    if (!match) {
        throw new DomainError(`Unknown class: ${classId}`);
    }
    return match;
}
/**
 * @param {string | null} classId
 * @returns {CharacterClass | null}
 */
export function findCharacterClass(classId) {
    if (!classId) {
        return null;
    }
    return CHARACTER_CLASSES.find((entry) => entry.id === classId) ?? null;
}
