/** @import { Equipment, EquipmentSlot, InventoryEntry, Player, PlayerInventory } from '../types.js' */
import { findCatalogItem } from '../catalog/items.js';
import { DomainError } from '../errors.js';
import { EQUIPMENT_SLOTS, } from '../types.js';
/** @type {{weapon: 'weaponItemId', armor: 'armorItemId', accessory: 'accessoryItemId'}} */
const SLOT_FIELD = {
    weapon: 'weaponItemId',
    armor: 'armorItemId',
    accessory: 'accessoryItemId',
};
/**
 * @param {Equipment} equipment
 * @param {EquipmentSlot} slot
 * @returns {string | null}
 */
export function equippedItemId(equipment, slot) {
    return equipment[SLOT_FIELD[slot]];
}
/**
 * @param {PlayerInventory} inventory
 * @param {string} itemId
 * @returns {boolean}
 */
export function ownsItem(inventory, itemId) {
    return inventory.entries.some((entry) => entry.itemId === itemId && entry.quantity >= 1);
}
/**
 * @typedef {Object} PurchaseResult
 * @property {Player} player
 * @property {PlayerInventory} inventory
 * @property {InventoryEntry} entry
 */
/**
 * Buy one catalog item. Gold on hand drops by the catalog price.
 * Lifetime gold earned stays as it was. The item is not equipped.
 */
/**
 * @param {{ player: Player; inventory: PlayerInventory; itemId: string; entryId: string; purchasedAt: string; }} input
 * @returns {PurchaseResult}
 */
export function purchaseItemRecord(input) {
    const item = findCatalogItem(input.itemId);
    if (!item) {
        throw new DomainError('item_unknown');
    }
    if (ownsItem(input.inventory, item.id)) {
        throw new DomainError('already_owned');
    }
    if (input.player.gold < item.price) {
        throw new DomainError('gold_short');
    }
    /** @type {InventoryEntry} */
    const entry = {
        id: input.entryId,
        playerId: input.player.id,
        itemId: item.id,
        quantity: 1,
        acquiredAt: input.purchasedAt,
    };
    /** @type {Player} */
    const player = {
        ...input.player,
        gold: input.player.gold - item.price,
        updatedAt: input.purchasedAt,
    };
    return {
        player,
        entry,
        inventory: {
            ...input.inventory,
            entries: [entry, ...input.inventory.entries],
        },
    };
}
/**
 * @typedef {Object} EquipResult
 * @property {PlayerInventory} inventory
 * @property {string} itemId
 * @property {string | null} replacedItemId
 */
/**
 * Equip an owned item into its catalog slot.
 * A different item already in that slot stays owned and leaves the slot.
 */
/**
 * @param {PlayerInventory} inventory
 * @param {string} itemId
 * @param {EquipmentSlot} [slot]
 * @returns {EquipResult}
 */
export function equipItemRecord(inventory, itemId, slot) {
    const item = findCatalogItem(itemId);
    if (!item) {
        throw new DomainError('item_unknown');
    }
    if (slot !== undefined && slot !== item.slot) {
        throw new DomainError('slot_mismatch');
    }
    if (!ownsItem(inventory, item.id)) {
        throw new DomainError('not_owned');
    }
    for (const other of EQUIPMENT_SLOTS) {
        if (other !== item.slot && equippedItemId(inventory.equipment, other) === item.id) {
            throw new DomainError('slot_mismatch');
        }
    }
    const field = SLOT_FIELD[item.slot];
    const current = inventory.equipment[field];
    if (current === item.id) {
        throw new DomainError('already_equipped');
    }
    return {
        itemId: item.id,
        replacedItemId: current,
        inventory: {
            ...inventory,
            equipment: { ...inventory.equipment, [field]: item.id },
        },
    };
}
/**
 * @typedef {Object} UnequipResult
 * @property {PlayerInventory} inventory
 * @property {string} itemId
 */
/** Clear one slot. The item stays in inventory. */
/**
 * @param {PlayerInventory} inventory
 * @param {EquipmentSlot} slot
 * @returns {UnequipResult}
 */
export function unequipItemRecord(inventory, slot) {
    if (!(EQUIPMENT_SLOTS).includes(slot)) {
        throw new DomainError('slot_invalid');
    }
    const itemId = equippedItemId(inventory.equipment, slot);
    if (!itemId) {
        throw new DomainError('nothing_equipped');
    }
    return {
        itemId,
        inventory: {
            ...inventory,
            equipment: { ...inventory.equipment, [SLOT_FIELD[slot]]: null },
        },
    };
}
