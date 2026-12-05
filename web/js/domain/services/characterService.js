/** @import { AvatarId, Character, CharacterClassId, CharacterStats, Player, StatKey } from '../types.js' */
import { DomainError } from '../errors.js';
import { CHARACTER_NAME_MAX, CHARACTER_NAME_MIN } from '../rules.js';
import { createBaseStats } from './statsService.js';
import { AVATAR_IDS, STAT_KEYS, } from '../types.js';
/** @typedef {'required' | 'too_short' | 'too_long' | 'invalid'} NameValidationCode */
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
/**
 * @param {string} raw
 * @returns {NameValidationCode | null}
 */
export function validateCharacterName(raw) {
    const name = raw.trim();
    if (name.length === 0) {
        return 'required';
    }
    if (name.length < CHARACTER_NAME_MIN) {
        return 'too_short';
    }
    if (name.length > CHARACTER_NAME_MAX) {
        return 'too_long';
    }
    if (!NAME_PATTERN.test(name)) {
        return 'invalid';
    }
    return null;
}
/**
 * @typedef {Object} NewCharacterDraft
 * @property {Player} player
 * @property {Character} character
 */
/**
 * @param {{ playerId: string; characterId: string; name: string; classId: CharacterClassId; avatarId: AvatarId; createdAt: string; }} input
 * @returns {NewCharacterDraft}
 */
export function buildNewCharacter(input) {
    const nameError = validateCharacterName(input.name);
    if (nameError) {
        throw new DomainError(nameError);
    }
    const name = input.name.trim();
    /** @type {Player} */
    const player = {
        id: input.playerId,
        displayName: name,
        gold: 0,
        lifetimeGoldEarned: 0,
        onboardingCompleted: true,
        createdAt: input.createdAt,
        updatedAt: input.createdAt,
    };
    /** @type {Character} */
    const character = {
        id: input.characterId,
        playerId: input.playerId,
        name,
        classId: input.classId,
        avatarId: input.avatarId,
        level: 1,
        experience: 0,
        unspentStatPoints: 0,
        unspentSkillPoints: 0,
        stats: createBaseStats(),
        createdAt: input.createdAt,
        updatedAt: input.createdAt,
    };
    return { player, character };
}
/** @typedef {Partial<Record<StatKey, number>>} AttributeSpend */
/**
 * Spend unspent points on stored attributes. Class bonuses are not written here.
 * One point raises one attribute by one. The spend is all or nothing.
 */
/**
 * @param {Character} character
 * @param {AttributeSpend} spend
 * @param {string} updatedAt
 * @returns {Character}
 */
export function allocateAttributePoints(character, spend, updatedAt) {
    /** @type {CharacterStats} */
    const stats = { ...character.stats };
    let total = 0;
    for (const key of STAT_KEYS) {
        const amount = spend[key] ?? 0;
        if (!Number.isInteger(amount) || amount < 0) {
            throw new DomainError('allocation_invalid');
        }
        stats[key] += amount;
        total += amount;
    }
    if (total === 0) {
        throw new DomainError('allocation_invalid');
    }
    if (total > character.unspentStatPoints) {
        throw new DomainError('points_short');
    }
    return {
        ...character,
        stats,
        unspentStatPoints: character.unspentStatPoints - total,
        updatedAt,
    };
}
/**
 * @param {string} value
 * @returns {value is AvatarId}
 */
function isAvatarId(value) {
    return /** @type {readonly string[]} */ (AVATAR_IDS).includes(value);
}
/**
 * Rename the character and change the avatar. The class is left as stored.
 * The player display name follows the character name.
 */
/**
 * @param {Player} player
 * @param {Character} character
 * @param {{ name?: string; avatarId?: string }} input
 * @param {string} updatedAt
 * @returns {{ player: Player; character: Character }}
 */
export function reviseCharacterProfileRecord(player, character, input, updatedAt) {
    if (input.name === undefined && input.avatarId === undefined) {
        throw new DomainError('invalid');
    }
    let nextPlayer = player;
    let nextCharacter = character;
    if (input.name !== undefined) {
        const code = validateCharacterName(input.name);
        if (code) {
            throw new DomainError(code);
        }
        const name = input.name.trim();
        nextPlayer = { ...nextPlayer, displayName: name, updatedAt };
        nextCharacter = { ...nextCharacter, name, updatedAt };
    }
    if (input.avatarId !== undefined) {
        if (!isAvatarId(input.avatarId)) {
            throw new DomainError('avatarRequired');
        }
        nextCharacter = { ...nextCharacter, avatarId: input.avatarId, updatedAt };
    }
    return { player: nextPlayer, character: nextCharacter };
}
