/** @import { CharacterClassId, Skill, SkillCategory, StatKey } from '../types.js' */
import { parseSkill } from '../schemas.js';
const RANK = 5;
const STAT_RANK = 3;
/**
 * @param {string} id
 * @param {CharacterClassId} classId
 * @param {number} requiredLevel
 * @returns {Skill}
 */
function adventure(id, classId, requiredLevel) {
    return parseSkill({
        id,
        classId,
        category: 'adventure',
        maxLevel: 1,
        gridX: 0,
        gridY: 0,
        requiredLevel,
        requiresSkillId: null,
        statKey: null,
        statPerRank: 0,
    });
}
/**
 * @param {string} id
 * @param {CharacterClassId} classId
 * @param {Exclude<SkillCategory, 'adventure'>} category
 * @param {number} gridX
 * @param {number} gridY
 * @param {string | null} requiresSkillId
 * @param {{ maxLevel?: number; statKey?: StatKey; statPerRank?: number }} [options]
 * @returns {Skill}
 */
function node(id, classId, category, gridX, gridY, requiresSkillId, options = {}) {
    const isStat = category === 'stat';
    return parseSkill({
        id,
        classId,
        category,
        maxLevel: options.maxLevel ?? (isStat ? STAT_RANK : RANK),
        gridX,
        gridY,
        requiredLevel: null,
        requiresSkillId,
        statKey: isStat ? (options.statKey ?? null) : null,
        statPerRank: isStat ? (options.statPerRank ?? 1) : 0,
    });
}
/**
 * One branching tree per class (passive left / active right / stats upward),
 * plus 3 adventure skills unlocked by character level.
 */
/**
 * @param {CharacterClassId} classId
 * @param {{ core: string; p1: string; p2: string; p3: string; pFork: string; pTip: string; a1: string; a2: string; a3: string; aFork: string; sUp: string; sLeft: string; sRight: string; sDeep: string; }} ids
 * @returns {Skill[]}
 */
function classTree(classId, ids) {
    const { core, p1, p2, p3, pFork, pTip, a1, a2, a3, aFork, sUp, sLeft, sRight, sDeep } = ids;
    /** @type {StatKey} */
    const primary = classId === 'mage' ? 'intelligence' : classId === 'assassin' || classId === 'ranger' ? 'agility' : 'strength';
    /** @type {StatKey} */
    const secondary = classId === 'mage' ? 'wisdom' : classId === 'ranger' ? 'wisdom' : classId === 'assassin' ? 'strength' : 'vitality';
    /** @type {StatKey} */
    const tertiary = classId === 'mage' ? 'vitality' : classId === 'assassin' ? 'vitality' : classId === 'ranger' ? 'agility' : 'agility';
    return [
        node(core, classId, 'passive', 0, 0, null),
        // Passive branch (left + down)
        node(p1, classId, 'passive', -2, 1, core),
        node(p2, classId, 'passive', -3, 2, p1),
        node(p3, classId, 'passive', -4, 3, p2),
        node(pFork, classId, 'passive', -1, 2, p1),
        node(pTip, classId, 'passive', -1, 3, pFork),
        // Active branch (right + down)
        node(a1, classId, 'active', 2, 1, core),
        node(a2, classId, 'active', 3, 2, a1),
        node(a3, classId, 'active', 4, 3, a2),
        node(aFork, classId, 'active', 1, 2, a1),
        // Stat spokes (up / diagonals)
        node(sUp, classId, 'stat', 0, -2, core, { statKey: primary }),
        node(sLeft, classId, 'stat', -1, -1, core, { statKey: secondary }),
        node(sRight, classId, 'stat', 1, -1, core, { statKey: tertiary }),
        node(sDeep, classId, 'stat', 0, -3, sUp, { statKey: primary }),
    ];
}
/** @type {readonly Skill[]} */
const SKILL_CATALOG = [
    // Warrior adventure
    adventure('iron_march', 'warrior', 1),
    adventure('war_trophy', 'warrior', 5),
    adventure('steadfast', 'warrior', 10),
    ...classTree('warrior', {
        core: 'warrior_core',
        p1: 'discipline',
        p2: 'endurance',
        p3: 'unbreakable',
        pFork: 'iron_guard',
        pTip: 'bulwark',
        a1: 'power_strike',
        a2: 'shield_bash',
        a3: 'war_cry',
        aFork: 'cleave',
        sUp: 'might',
        sLeft: 'grit',
        sRight: 'nerve',
        sDeep: 'titan',
    }),
    // Mage adventure
    adventure('scholar_path', 'mage', 1),
    adventure('relic_sense', 'mage', 5),
    adventure('calm_focus', 'mage', 10),
    ...classTree('mage', {
        core: 'mage_core',
        p1: 'insight',
        p2: 'deep-understanding',
        p3: 'arcane-insight',
        pFork: 'warding_mind',
        pTip: 'clarity',
        a1: 'arcane_bolt',
        a2: 'frost_ward',
        a3: 'mana_surge',
        aFork: 'spark_burst',
        sUp: 'intellect',
        sLeft: 'lore',
        sRight: 'resolve',
        sDeep: 'archmage',
    }),
    // Assassin adventure
    adventure('quiet_step', 'assassin', 1),
    adventure('purse_cut', 'assassin', 5),
    adventure('night_eye', 'assassin', 10),
    ...classTree('assassin', {
        core: 'assassin_core',
        p1: 'veil',
        p2: 'silent-momentum',
        p3: 'perfect-execution',
        pFork: 'smoke_veil',
        pTip: 'ghostwalk',
        a1: 'quick_cut',
        a2: 'shadow_step',
        a3: 'bleed',
        aFork: 'fan_of_knives',
        sUp: 'swift',
        sLeft: 'edge',
        sRight: 'poise',
        sDeep: 'lethal',
    }),
    // Ranger adventure
    adventure('trailblaze', 'ranger', 1),
    adventure('forage', 'ranger', 5),
    adventure('wind_read', 'ranger', 10),
    ...classTree('ranger', {
        core: 'ranger_core',
        p1: 'trail',
        p2: 'adaptability',
        p3: 'pathfinder',
        pFork: 'camouflage',
        pTip: 'wild_sense',
        a1: 'precise_shot',
        a2: 'twin_shot',
        a3: 'snare',
        aFork: 'piercing_arrow',
        sUp: 'keen',
        sLeft: 'sight',
        sRight: 'fleet',
        sDeep: 'marksman',
    }),
];
/** @type {readonly Skill[]} */
export const SKILLS = SKILL_CATALOG;
/**
 * @param {string} id
 * @returns {Skill | null}
 */
export function findSkill(id) {
    return SKILLS.find((skill) => skill.id === id) ?? null;
}
