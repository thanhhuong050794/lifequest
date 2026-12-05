/** @import { Character, CharacterSkill, CharacterStats, Item, PlayerInventory, StatKey } from '../types.js' */
import { findCharacterClass } from '../catalog/classes.js';
import { findCatalogItem } from '../catalog/items.js';
import { BASE_STAT_VALUE, CLASS_PRIMARY_STAT_BONUS } from '../rules.js';
import { skillTreeStatBonus } from './skillService.js';
import { STAT_KEYS } from '../types.js';
/**
 * @returns {CharacterStats}
 */
export function createBaseStats() {
    return {
        strength: BASE_STAT_VALUE,
        vitality: BASE_STAT_VALUE,
        intelligence: BASE_STAT_VALUE,
        agility: BASE_STAT_VALUE,
        wisdom: BASE_STAT_VALUE,
    };
}
/**
 * @param {string} itemId
 * @returns {Item | undefined}
 */
function catalogAsItem(itemId) {
    const defined = findCatalogItem(itemId);
    if (!defined) {
        return undefined;
    }
    return {
        id: defined.id,
        name: defined.id,
        description: '',
        rarity: defined.rarity,
        slot: defined.slot,
        statBonuses: defined.statBonuses,
        goldValue: defined.price,
    };
}
/**
 * @param {PlayerInventory} inventory
 * @param {readonly Item[]} items
 * @returns {Item[]}
 */
export function equippedItems(inventory, items) {
    const byId = new Map(items.map((item) => [item.id, item]));
    const ids = [
        inventory.equipment.weaponItemId,
        inventory.equipment.armorItemId,
        inventory.equipment.accessoryItemId,
    ];
    const seen = new Set();
    /** @type {Item[]} */
    const equipped = [];
    for (const id of ids) {
        if (!id || seen.has(id)) {
            continue;
        }
        seen.add(id);
        const item = catalogAsItem(id) ?? byId.get(id);
        if (item) {
            equipped.push(item);
        }
    }
    return equipped;
}
/** The class bonus for one attribute. It is computed, never stored. */
/**
 * @param {Character['classId']} classId
 * @param {StatKey} stat
 * @returns {number}
 */
export function classStatBonus(classId, stat) {
    const characterClass = findCharacterClass(classId);
    if (!characterClass?.primaryStats.includes(stat)) {
        return 0;
    }
    return CLASS_PRIMARY_STAT_BONUS;
}
/**
 * @typedef {Object} AttributeBreakdown
 * @property {number} base
 * @property {number} grown
 * @property {number} classBonus
 * @property {number} equipment
 * @property {number} skills
 * @property {number} effective
 */
/** Sum of one attribute across the equipped items. A repeated item id is counted once by `equippedItems`. */
/**
 * @param {readonly Item[]} equipped
 * @param {StatKey} stat
 * @returns {number}
 */
export function equipmentStatBonus(equipped, stat) {
    let total = 0;
    for (const item of equipped) {
        total += item.statBonuses[stat];
    }
    return total;
}
/**
 * Base is the starting attribute. Grown is the stored value above that base.
 * Class, equipment, and skill-tree stats are derived and never stored.
 */
/**
 * @param {Character} character
 * @param {readonly Item[]} equipped
 * @param {StatKey} stat
 * @param {readonly CharacterSkill[]} [unlockedSkills]
 * @returns {AttributeBreakdown}
 */
export function attributeBreakdown(character, equipped, stat, unlockedSkills = []) {
    const base = BASE_STAT_VALUE;
    const grown = character.stats[stat] - base;
    const classBonus = classStatBonus(character.classId, stat);
    const equipment = equipmentStatBonus(equipped, stat);
    const skills = skillTreeStatBonus(unlockedSkills, stat);
    return {
        base,
        grown,
        classBonus,
        equipment,
        skills,
        effective: character.stats[stat] + classBonus + equipment + skills,
    };
}
/**
 * Effective attributes are stored attributes plus class, gear, and skill-tree
 * stat nodes. Those bonuses are not written back onto the character.
 */
/**
 * @param {Character} character
 * @param {readonly Item[]} equipped
 * @param {readonly CharacterSkill[]} [unlockedSkills]
 * @returns {CharacterStats}
 */
export function getEffectiveStats(character, equipped, unlockedSkills = []) {
    const totals = createBaseStats();
    for (const key of STAT_KEYS) {
        totals[key] = attributeBreakdown(character, equipped, key, unlockedSkills).effective;
    }
    return totals;
}
