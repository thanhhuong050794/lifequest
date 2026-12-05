/** @import { Character, CharacterSkill, Skill, SkillCategory, StatKey, StoredClassId } from '../types.js' */
import { findSkill, SKILLS } from '../catalog/skills.js';
import { DomainError } from '../errors.js';
import { MAX_EQUIPPED_ACTIVE_SKILLS, SKILL_MAX_LEVEL } from '../rules.js';
import { CHARACTER_CLASS_IDS, STAT_KEYS } from '../types.js';
/** @type {readonly Exclude<SkillCategory, 'adventure'>[]} */
export const TREE_SKILL_CATEGORIES = [
    'passive',
    'active',
    'stat',
];
/**
 * @param {StoredClassId | null} classId
 * @returns {Skill[]}
 */
export function skillsForClass(classId) {
    if (!classId || !/** @type {readonly string[]} */ (CHARACTER_CLASS_IDS).includes(classId)) {
        return [];
    }
    return SKILLS.filter((skill) => skill.classId === classId);
}
/**
 * @param {StoredClassId | null} classId
 * @param {SkillCategory} category
 * @returns {Skill[]}
 */
export function skillsForClassCategory(classId, category) {
    return skillsForClass(classId)
        .filter((skill) => skill.category === category)
        .sort((a, b) => a.gridY - b.gridY || a.gridX - b.gridX);
}
/** Passive, active, and stat nodes for the branching tree UI. */
/**
 * @param {StoredClassId | null} classId
 * @returns {Skill[]}
 */
export function skillsForTree(classId) {
    return skillsForClass(classId)
        .filter((skill) => skill.category !== 'adventure')
        .sort((a, b) => a.gridY - b.gridY || a.gridX - b.gridX);
}
/**
 * @param {readonly CharacterSkill[]} unlocked
 * @param {string} skillId
 * @returns {CharacterSkill | null}
 */
export function ownedSkill(unlocked, skillId) {
    return unlocked.find((row) => row.skillId === skillId) ?? null;
}
/**
 * Adventure skills unlock by character level. They are never bought with skill points.
 */
/**
 * @param {Pick<Character, 'id' | 'classId' | 'level'>} character
 * @param {readonly CharacterSkill[]} unlocked
 * @param {string} unlockedAt
 * @returns {CharacterSkill[]}
 */
export function planAdventureUnlocks(character, unlocked, unlockedAt) {
    const owned = new Set(unlocked.map((row) => row.skillId));
    return skillsForClassCategory(character.classId, 'adventure')
        .filter((skill) => skill.requiredLevel !== null &&
        character.level >= skill.requiredLevel &&
        !owned.has(skill.id))
        .map((skill) => ({
        characterId: character.id,
        skillId: skill.id,
        level: 1,
        unlockedAt,
    }));
}
/**
 * @param {Pick<Character, 'classId' | 'unspentSkillPoints'>} character
 * @param {readonly CharacterSkill[]} unlocked
 * @param {string} skillId
 * @returns {boolean}
 */
export function canRaiseSkill(character, unlocked, skillId) {
    const skill = findSkill(skillId);
    if (!skill || character.classId !== skill.classId) {
        return false;
    }
    if (skill.category === 'adventure') {
        return false;
    }
    if (character.unspentSkillPoints < 1) {
        return false;
    }
    if (skill.requiresSkillId) {
        const prereq = ownedSkill(unlocked, skill.requiresSkillId);
        if (!prereq || prereq.level < 1) {
            return false;
        }
    }
    const current = ownedSkill(unlocked, skillId);
    const nextLevel = (current?.level ?? 0) + 1;
    return nextLevel <= Math.min(skill.maxLevel, SKILL_MAX_LEVEL);
}
/**
 * Spend one skill point to unlock or raise a tree skill (max per node).
 */
/**
 * @param {Character} character
 * @param {readonly CharacterSkill[]} unlocked
 * @param {string} skillId
 * @param {string} updatedAt
 * @returns {{ character: Character; skills: CharacterSkill[] }}
 */
export function raiseSkillRank(character, unlocked, skillId, updatedAt) {
    if (!canRaiseSkill(character, unlocked, skillId)) {
        throw new DomainError('skill_raise_blocked');
    }
    const skill = /** @type {Skill} */ (findSkill(skillId));
    const current = ownedSkill(unlocked, skillId);
    const nextLevel = (current?.level ?? 0) + 1;
    /** @type {CharacterSkill} */
    const nextRow = current
        ? { ...current, level: nextLevel }
        : { characterId: character.id, skillId: skill.id, level: 1, unlockedAt: updatedAt };
    const skills = current
        ? unlocked.map((row) => (row.skillId === skillId ? nextRow : row))
        : [...unlocked, nextRow];
    return {
        character: {
            ...character,
            unspentSkillPoints: character.unspentSkillPoints - 1,
            updatedAt,
        },
        skills,
    };
}
/**
 * @param {readonly CharacterSkill[]} unlocked
 * @param {readonly string[]} equippedIds
 * @param {string} skillId
 * @returns {string[]}
 */
export function equipActiveSkill(unlocked, equippedIds, skillId) {
    const owned = ownedSkill(unlocked, skillId);
    const skill = findSkill(skillId);
    if (!owned || !skill || skill.category !== 'active') {
        throw new DomainError('skill_equip_invalid');
    }
    if (equippedIds.includes(skillId)) {
        return [...equippedIds];
    }
    if (equippedIds.length >= MAX_EQUIPPED_ACTIVE_SKILLS) {
        throw new DomainError('skill_equip_full');
    }
    return [...equippedIds, skillId];
}
/**
 * @param {readonly string[]} equippedIds
 * @param {string} skillId
 * @returns {string[]}
 */
export function unequipActiveSkill(equippedIds, skillId) {
    return equippedIds.filter((id) => id !== skillId);
}
/**
 * @param {readonly CharacterSkill[]} unlocked
 * @param {StatKey} stat
 * @returns {number}
 */
export function skillTreeStatBonus(unlocked, stat) {
    let total = 0;
    for (const row of unlocked) {
        const skill = findSkill(row.skillId);
        if (!skill || skill.category !== 'stat' || skill.statKey !== stat) {
            continue;
        }
        total += row.level * skill.statPerRank;
    }
    return total;
}
/**
 * @param {readonly CharacterSkill[]} unlocked
 * @returns {Record<StatKey, number>}
 */
export function allSkillTreeStatBonuses(unlocked) {
    /** @type {Record<StatKey, number>} */
    const totals = /** @type {Record<StatKey, number>} */ (Object.fromEntries(STAT_KEYS.map((key) => [key, 0])));
    for (const key of STAT_KEYS) {
        totals[key] = skillTreeStatBonus(unlocked, key);
    }
    return totals;
}
/**
 * @param {readonly CharacterSkill[]} unlocked
 * @returns {{ runChanceBonus: number; victoryGoldBonus: number; defenseBonus: number; }}
 */
export function adventureBonus(unlocked) {
    let runChanceBonus = 0;
    let victoryGoldBonus = 0;
    let defenseBonus = 0;
    for (const row of unlocked) {
        const skill = findSkill(row.skillId);
        if (!skill || skill.category !== 'adventure') {
            continue;
        }
        if (['iron_march', 'quiet_step', 'trailblaze', 'scholar_path'].includes(skill.id)) {
            runChanceBonus += 0.02;
        }
        if (['war_trophy', 'purse_cut', 'forage', 'relic_sense'].includes(skill.id)) {
            victoryGoldBonus += 1;
        }
        if (['steadfast', 'night_eye', 'wind_read', 'calm_focus'].includes(skill.id)) {
            defenseBonus += 1;
        }
    }
    return { runChanceBonus, victoryGoldBonus, defenseBonus };
}
