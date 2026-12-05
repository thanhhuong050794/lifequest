/** @import { CharacterStats, EquipmentSlot, ItemRarity } from '../types.js' */
import { equipmentDefinitionSchema as definitionSchema } from '../schemas.js';
/**
 * Fixed shop catalog. Display names live in the locale files.
 * Epic and legendary remain valid rarities; this catalog does not sell them.
 */
/**
 * @typedef {Object} EquipmentDefinition
 * @property {string} id
 * @property {EquipmentSlot} slot
 * @property {ItemRarity} rarity
 * @property {number} price
 * @property {CharacterStats} statBonuses
 */
/** @type {CharacterStats} */
const ZERO = {
    strength: 0,
    vitality: 0,
    intelligence: 0,
    agility: 0,
    wisdom: 0,
};
/**
 * @param {string} id
 * @param {EquipmentSlot} slot
 * @param {ItemRarity} rarity
 * @param {number} price
 * @param {Partial<CharacterStats>} bonuses
 * @returns {EquipmentDefinition}
 */
function piece(id, slot, rarity, price, bonuses) {
    return definitionSchema.parse({
        id,
        slot,
        rarity,
        price,
        statBonuses: { ...ZERO, ...bonuses },
    });
}
/** @type {readonly EquipmentDefinition[]} */
const CATALOG = [
    piece('worn-blade', 'weapon', 'common', 45, { strength: 1 }),
    piece('hunting-bow', 'weapon', 'uncommon', 110, { agility: 2 }),
    piece('oak-staff', 'weapon', 'uncommon', 110, { intelligence: 1, wisdom: 1 }),
    piece('wayfarer-spear', 'weapon', 'rare', 200, { strength: 1, agility: 2, vitality: 1 }),
    piece('travel-cloak', 'armor', 'common', 45, { vitality: 1 }),
    piece('leather-jerkin', 'armor', 'uncommon', 110, { agility: 1, vitality: 1 }),
    piece('scholar-robe', 'armor', 'rare', 200, { intelligence: 2, wisdom: 1 }),
    piece('pathfinder-coat', 'armor', 'rare', 200, { agility: 1, vitality: 2 }),
    piece('copper-band', 'accessory', 'common', 45, { wisdom: 1 }),
    piece('focus-charm', 'accessory', 'uncommon', 110, { intelligence: 2 }),
    piece('swift-band', 'accessory', 'uncommon', 110, { agility: 1, wisdom: 1 }),
    piece('heartwood-locket', 'accessory', 'rare', 200, { vitality: 1, wisdom: 2, strength: 1 }),
];
/** @type {readonly EquipmentDefinition[]} */
export const EQUIPMENT_CATALOG = CATALOG;
const BY_ID = new Map(EQUIPMENT_CATALOG.map((item) => [item.id, item]));
/**
 * @param {string} itemId
 * @returns {EquipmentDefinition | undefined}
 */
export function findCatalogItem(itemId) {
    return BY_ID.get(itemId);
}
