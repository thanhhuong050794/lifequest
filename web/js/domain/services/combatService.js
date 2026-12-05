/** @import { CampaignAction, CampaignBattleRewards, CampaignBattleState, CampaignCombatant, CampaignProgress, CampaignStage, Character, CharacterSkill, Item, PlayerInventory } from '../types.js' */
import { DomainError } from '../errors.js';
import { CAMPAIGN_RUN_AGILITY_FACTOR, CAMPAIGN_RUN_BASE_CHANCE, CAMPAIGN_RUN_MAX_CHANCE, CAMPAIGN_SKILL_MP_COST, } from '../rules.js';
import { campaignStageCount, findCampaignStage } from '../catalog/campaign.js';
import { equippedItems, getEffectiveStats } from './statsService.js';
/**
 * @typedef {Object} AdventureCombatBonus
 * @property {number} runChanceBonus
 * @property {number} victoryGoldBonus
 * @property {number} defenseBonus
 */
/** @type {AdventureCombatBonus} */
const EMPTY_BONUS = {
    runChanceBonus: 0,
    victoryGoldBonus: 0,
    defenseBonus: 0,
};
/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
/**
 * @param {number} power
 * @param {number} defense
 * @param {number} variance
 * @returns {number}
 */
function damageRoll(power, defense, variance) {
    const raw = power - Math.floor(defense * 0.45) + variance;
    return Math.max(1, raw);
}
/**
 * @param {number} level
 * @returns {number}
 */
function rankScale(level) {
    return 1 + 0.12 * Math.max(0, Math.min(5, level) - 1);
}
/**
 * @param {Character} character
 * @param {PlayerInventory} inventory
 * @param {readonly Item[]} items
 * @param {AdventureCombatBonus} [bonus]
 * @param {readonly CharacterSkill[]} [unlockedSkills]
 * @returns {CampaignCombatant}
 */
export function buildPlayerCombatant(character, inventory, items, bonus = EMPTY_BONUS, unlockedSkills = []) {
    const stats = getEffectiveStats(character, equippedItems(inventory, items), unlockedSkills);
    const maxHp = 42 + stats.vitality * 8 + character.level * 5;
    const maxMp = 16 + stats.intelligence * 2 + stats.wisdom * 2;
    return {
        nameKey: 'campaign.combat.you',
        hp: maxHp,
        maxHp,
        mp: maxMp,
        maxMp,
        attack: 6 + stats.strength * 2 + Math.floor(stats.agility * 0.5),
        magic: 6 + stats.intelligence * 2 + Math.floor(stats.wisdom * 0.5),
        defense: 3 + stats.vitality + Math.floor(stats.agility * 0.4) + bonus.defenseBonus,
        agility: stats.agility,
    };
}
/**
 * @param {CampaignStage} stage
 * @returns {CampaignCombatant}
 */
function buildEnemyCombatant(stage) {
    return {
        nameKey: stage.enemy.nameKey,
        hp: stage.enemy.maxHp,
        maxHp: stage.enemy.maxHp,
        mp: 0,
        maxMp: 0,
        attack: stage.enemy.attack,
        magic: 0,
        defense: stage.enemy.defense,
        agility: 5 + stage.chapterIndex * 2,
    };
}
/**
 * @param {string} playerId
 * @param {string} updatedAt
 * @returns {CampaignProgress}
 */
export function defaultCampaignProgress(playerId, updatedAt) {
    return {
        playerId,
        chapterIndex: 1,
        stagesCleared: 0,
        updatedAt,
    };
}
/**
 * @param {CampaignProgress} progress
 * @returns {CampaignStage | null}
 */
export function nextPlayableStage(progress) {
    return findCampaignStage(progress.chapterIndex, progress.stagesCleared);
}
/**
 * @param {CampaignProgress} progress
 * @param {Character} character
 * @param {PlayerInventory} inventory
 * @param {readonly Item[]} items
 * @param {AdventureCombatBonus} [bonus]
 * @param {readonly CharacterSkill[]} [unlockedSkills]
 * @returns {CampaignBattleState}
 */
export function startCampaignBattle(progress, character, inventory, items, bonus = EMPTY_BONUS, unlockedSkills = []) {
    const stage = nextPlayableStage(progress);
    if (!stage) {
        throw new DomainError('campaign_complete');
    }
    return {
        chapterIndex: stage.chapterIndex,
        stageIndex: stage.stageIndex,
        stageId: stage.id,
        player: buildPlayerCombatant(character, inventory, items, bonus, unlockedSkills),
        enemy: buildEnemyCombatant(stage),
        outcome: 'ongoing',
        log: ['campaign.log.battle_start'],
        turn: 1,
    };
}
/**
 * @param {CampaignBattleState} state
 * @param {string} line
 * @returns {CampaignBattleState}
 */
function appendLog(state, line) {
    return { ...state, log: [...state.log, line] };
}
/**
 * @param {CampaignBattleState} state
 * @param {number} variance
 * @returns {CampaignBattleState}
 */
function enemyStrike(state, variance) {
    if (state.outcome !== 'ongoing') {
        return state;
    }
    const hit = damageRoll(state.enemy.attack, state.player.defense, variance);
    const hp = Math.max(0, state.player.hp - hit);
    /** @type {CampaignBattleState} */
    let next = appendLog({
        ...state,
        player: { ...state.player, hp },
    }, 'campaign.log.enemy_hit');
    if (hp <= 0) {
        next = { ...next, outcome: 'defeat', log: [...next.log, 'campaign.log.defeat'] };
    }
    return next;
}
/**
 * @param {CampaignBattleState} state
 * @param {number} variance
 * @returns {CampaignBattleState}
 */
function afterPlayerAction(state, variance) {
    if (state.outcome !== 'ongoing') {
        return state;
    }
    if (state.enemy.hp <= 0) {
        return appendLog({ ...state, outcome: 'victory' }, 'campaign.log.victory');
    }
    return enemyStrike({ ...state, turn: state.turn + 1 }, variance);
}
/**
 * @param {string} skillId
 * @param {CampaignCombatant} player
 * @param {number} [level]
 * @returns {number}
 */
export function skillDamage(skillId, player, level = 1) {
    const scale = rankScale(level);
    let base;
    switch (skillId) {
        case 'arcane_bolt':
            base = Math.floor(player.magic * 1.65);
            break;
        case 'frost_ward':
            base = Math.floor(player.magic * 1.35 + player.defense * 0.4);
            break;
        case 'mana_surge':
            base = Math.floor(player.magic * 2.0);
            break;
        case 'quick_cut':
            base = Math.floor(player.attack * 0.85 + player.agility * 1.2);
            break;
        case 'shadow_step':
            base = Math.floor(player.attack * 0.7 + player.agility * 1.5);
            break;
        case 'bleed':
            base = Math.floor(player.attack * 1.1 + player.agility * 0.9);
            break;
        case 'precise_shot':
            base = Math.floor(player.attack * 0.7 + player.magic * 0.9 + player.agility * 0.6);
            break;
        case 'twin_shot':
            base = Math.floor(player.attack * 1.25 + player.agility * 0.8);
            break;
        case 'snare':
            base = Math.floor(player.attack * 0.9 + player.agility * 1.1);
            break;
        case 'shield_bash':
            base = Math.floor(player.attack * 1.2 + player.defense * 0.6);
            break;
        case 'war_cry':
            base = Math.floor(player.attack * 1.4 + player.magic * 0.4);
            break;
        case 'cleave':
            base = Math.floor(player.attack * 1.45);
            break;
        case 'spark_burst':
            base = Math.floor(player.magic * 1.5);
            break;
        case 'fan_of_knives':
            base = Math.floor(player.attack * 0.95 + player.agility * 1.35);
            break;
        case 'piercing_arrow':
            base = Math.floor(player.attack * 1.15 + player.agility * 1.0);
            break;
        case 'power_strike':
        default:
            base = Math.floor(player.attack * 1.7);
            break;
    }
    return Math.max(1, Math.floor(base * scale));
}
/**
 * @param {CampaignBattleState} state
 * @param {CampaignAction} action
 * @param {string | null} skillId
 * @param {number} skillLevel
 * @param {number} roll
 * @param {AdventureCombatBonus} [bonus]
 * @returns {CampaignBattleState}
 */
export function resolveCampaignAction(state, action, skillId, skillLevel, roll, bonus = EMPTY_BONUS) {
    if (state.outcome !== 'ongoing') {
        throw new DomainError('battle_over');
    }
    const variance = Math.floor((roll * 5) % 5) - 2;
    if (action === 'run') {
        const chance = clamp(CAMPAIGN_RUN_BASE_CHANCE +
            state.player.agility * CAMPAIGN_RUN_AGILITY_FACTOR +
            bonus.runChanceBonus, 0, CAMPAIGN_RUN_MAX_CHANCE);
        if (roll < chance) {
            return appendLog({ ...state, outcome: 'fled' }, 'campaign.log.fled');
        }
        const failed = appendLog(state, 'campaign.log.run_failed');
        return enemyStrike({ ...failed, turn: failed.turn + 1 }, variance);
    }
    if (action === 'skill') {
        if (!skillId) {
            throw new DomainError('skill_equip_invalid');
        }
        if (state.player.mp < CAMPAIGN_SKILL_MP_COST) {
            throw new DomainError('not_enough_mp');
        }
        const hit = damageRoll(skillDamage(skillId, state.player, skillLevel), state.enemy.defense, variance + 1);
        /** @type {CampaignBattleState} */
        const next = {
            ...state,
            player: { ...state.player, mp: state.player.mp - CAMPAIGN_SKILL_MP_COST },
            enemy: { ...state.enemy, hp: Math.max(0, state.enemy.hp - hit) },
            log: [...state.log, 'campaign.log.skill_hit'],
        };
        return afterPlayerAction(next, variance);
    }
    const hit = damageRoll(state.player.attack, state.enemy.defense, variance);
    /** @type {CampaignBattleState} */
    const next = {
        ...state,
        enemy: { ...state.enemy, hp: Math.max(0, state.enemy.hp - hit) },
        log: [...state.log, 'campaign.log.attack_hit'],
    };
    return afterPlayerAction(next, variance);
}
/**
 * @param {CampaignStage} stage
 * @param {CampaignBattleState['outcome']} outcome
 * @param {number} playerGold
 * @param {readonly string[]} ownedItemIds
 * @param {readonly string[]} catalogItemIds
 * @param {number} roll
 * @param {AdventureCombatBonus} [bonus]
 * @returns {CampaignBattleRewards}
 */
export function planCampaignRewards(stage, outcome, playerGold, ownedItemIds, catalogItemIds, roll, bonus = EMPTY_BONUS) {
    if (outcome === 'defeat') {
        return {
            experience: 0,
            gold: 0,
            lootItemId: null,
            goldLost: Math.min(playerGold, stage.defeatGoldLoss),
        };
    }
    if (outcome !== 'victory') {
        return { experience: 0, gold: 0, lootItemId: null, goldLost: 0 };
    }
    const missing = catalogItemIds.filter((id) => !ownedItemIds.includes(id));
    const lootItemId = roll < stage.lootChance && missing.length > 0
        ? missing[Math.floor(roll * missing.length * 10) % missing.length]
        : null;
    return {
        experience: stage.experienceReward,
        gold: stage.goldReward + bonus.victoryGoldBonus,
        lootItemId,
        goldLost: 0,
    };
}
/**
 * @param {CampaignProgress} progress
 * @param {CampaignStage} stage
 * @param {string} updatedAt
 * @returns {CampaignProgress}
 */
export function advanceCampaignProgress(progress, stage, updatedAt) {
    if (stage.chapterIndex !== progress.chapterIndex || stage.stageIndex !== progress.stagesCleared) {
        throw new DomainError('campaign_stage_mismatch');
    }
    const stageCount = campaignStageCount(progress.chapterIndex);
    if (stageCount <= 0) {
        throw new DomainError('campaign_missing');
    }
    const cleared = progress.stagesCleared + 1;
    if (cleared >= stageCount) {
        const nextChapter = progress.chapterIndex + 1;
        if (findCampaignStage(nextChapter, 0)) {
            return {
                playerId: progress.playerId,
                chapterIndex: nextChapter,
                stagesCleared: 0,
                updatedAt,
            };
        }
        return {
            playerId: progress.playerId,
            chapterIndex: progress.chapterIndex,
            stagesCleared: cleared,
            updatedAt,
        };
    }
    return {
        playerId: progress.playerId,
        chapterIndex: progress.chapterIndex,
        stagesCleared: cleared,
        updatedAt,
    };
}
