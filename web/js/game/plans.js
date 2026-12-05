import { applyShopOrder, assertAllowedOutfit } from './shopOrders.js';
import { planAppearanceSave } from '../../character/appearanceSave.js';
import { AppError } from '../data/errors.js';
import { catalogItems, completionKey, occurrenceKey } from '../data/saveRepository.js';
import { CHARACTER_CLASS_IDS, AVATAR_IDS } from '../domain/types.js';
import { MAX_EQUIPPED_ACTIVE_SKILLS } from '../domain/rules.js';
import { buildNewCharacter, allocateAttributePoints, reviseCharacterProfileRecord } from '../domain/services/characterService.js';
import { createQuest, editQuest, archiveQuestRecord, canDeleteQuest, planOccurrences,
  resolveQuestCompletion, isAssignedNow } from '../domain/services/questService.js';
import { planSystemQuestChanges, acceptSideQuestRecord } from '../domain/services/systemQuestService.js';
import { periodKey, currentPeriodKey } from '../domain/services/recurrence.js';
import { purchaseItemRecord, equipItemRecord, unequipItemRecord } from '../domain/services/equipmentService.js';
import { raiseSkillRank, ownedSkill, adventureBonus } from '../domain/services/skillService.js';
import { findSkill } from '../domain/catalog/skills.js';
import { cosmeticOwnershipKeys, shopCosmetic } from '../domain/catalog/shopCosmetics.js';
import { chooseRegularAvatarFrame, ownedAvatarFrame } from '../domain/catalog/avatarFrames.js';
import { defaultCampaignProgress, startCampaignBattle, resolveCampaignAction, planCampaignRewards,
  advanceCampaignProgress } from '../domain/services/combatService.js';
import { findCampaignStage } from '../domain/catalog/campaign.js';
import { stampCampaignChapterSave } from '../domain/services/campaignVisa.js';
import { applyExperience } from '../domain/services/levelService.js';
import { planAchievementSettlement } from '../domain/services/planAchievementSettlement.js';
import { planAdventureSkillSync } from '../domain/services/planAdventureSkillSync.js';
import { questRewardNotice, achievementRewardNotice } from '../domain/services/rewardNotice.js';

function fail(code) { throw new AppError(code, { kind: 'domain' }); }
function requireSave(snapshot) { if (!snapshot) fail('save_missing'); return snapshot; }
function replace(rows, row) {
  const index = rows.findIndex(entry => entry.id === row.id);
  if (index < 0) rows.push(row); else rows[index] = row;
}
function skillNotice(plan) {
  return plan.newSkillIds.length ? [{ kind: 'skills', payload: { skillIds: plan.newSkillIds } }] : [];
}

export function syncSystem(s, context) {
  const plan = planSystemQuestChanges(s.quests, context.now, context.timestamp, context.id);
  for (const row of [...plan.created, ...plan.updated]) replace(s.quests, row);
  const missing = planOccurrences(s.quests, s.occurrences, context.now, context.id);
  s.occurrences.push(...missing.map(row => ({ ...row, id: occurrenceKey(row.questId, row.periodKey) })));
}

function settlement(s, scope, context) {
  const result = planAchievementSettlement({ player: s.player, character: s.character,
    completions: scope === 'quest' ? s.completions : [], skills: s.skills,
    ownedItemIds: ['collection', 'equipment'].includes(scope) ? s.inventory.entries.map(row => row.itemId) : [],
    equippedSlots: scope === 'equipment' || scope === 'collection'
      ? ['weaponItemId', 'armorItemId', 'accessoryItemId'].filter(key => s.inventory.equipment[key]).length : 0,
    scope, now: context.now, unlockedAt: context.timestamp, existingUnlocks: s.unlockedAchievements });
  s.player = result.player;
  s.character = result.character;
  s.skills = result.skills;
  s.unlockedAchievements.push(...result.unlocks);
  if (result.streak) s.achievementStreak = result.streak;
  return result;
}

function achievementNotices(s, result) {
  return [...skillNotice(result), ...(result.unlocks.length ? [{ kind: 'reward',
    payload: achievementRewardNotice({ level: s.character.level, levelsGained: result.levelsGained,
      milestones: result.grants }) }] : [])];
}

export function planRefresh(snapshot, context) {
  if (!snapshot) return null;
  syncSystem(snapshot, context);
  const adventure = planAdventureSkillSync(snapshot.character, snapshot.skills, context.timestamp);
  snapshot.skills = adventure.skills;
  return { snapshot, notices: [] };
}

export function planCommand(name, snapshot, args, context) {
  const { uid, now, timestamp, id, language } = context;
  if (name === 'createCharacter') {
    if (snapshot) fail('save_exists');
    const input = args[0];
    if (!CHARACTER_CLASS_IDS.includes(input.classId)) fail('classRequired');
    if (!AVATAR_IDS.includes(input.avatarId)) fail('avatarRequired');
    const draft = buildNewCharacter({ ...input, playerId: uid, characterId: id(), createdAt: timestamp });
    const adventure = planAdventureSkillSync(draft.character, [], timestamp);
    const s = { uid, schemaVersion: 1, revision: 1, ...draft, quests: [], occurrences: [], completions: [],
      inventory: { playerId: uid, entries: [], equipment: { playerId: uid, weaponItemId: null,
        armorItemId: null, accessoryItemId: null } }, items: catalogItems(), skills: adventure.skills,
      equippedActiveIds: [], unlockedAchievements: [], achievementStreak: { playerId: uid,
        dailyStreak: 0, dailyLastPeriod: null, weeklyStreak: 0, weeklyLastPeriod: null },
      campaignProgress: defaultCampaignProgress(uid, timestamp), settings: { language } };
    syncSystem(s, context);
    return { snapshot: s, returnSnapshot: true, notices: [] };
  }

  const s = requireSave(snapshot);
  let result;
  let notices = [];
  const questById = questId => s.quests.find(row => row.id === questId) ?? fail('not_found');
  switch (name) {
    case 'completeQuest': {
      syncSystem(s, context);
      const quest = questById(args[0]);
      if (!isAssignedNow(quest, now)) fail('not_active');
      const key = currentPeriodKey(quest.recurrence, now);
      const occurrence = key ? s.occurrences.find(row => row.questId === quest.id && row.periodKey === key) : null;
      if (key && (!occurrence || occurrence.periodKey !== periodKey(quest.recurrence, now))) fail('not_active');
      const completedId = completionKey(quest.id, key);
      if (s.completions.some(row => row.id === completedId)) fail('already_complete');
      const completion = resolveQuestCompletion({ quest, player: s.player, character: s.character,
        completionId: completedId, completedAt: timestamp, unlockedAchievementIds: [],
        questsCompletedBefore: s.completions.length, quests: s.quests, occurrence,
        skillLevels: Object.fromEntries(s.skills.map(row => [row.skillId, row.level])), occurrences: s.occurrences });
      s.player = completion.player;
      s.character = completion.character;
      replace(s.quests, completion.quest);
      if (completion.occurrence) replace(s.occurrences, completion.occurrence);
      s.completions.push(completion.completion);
      syncSystem(s, context);
      const settled = settlement(s, 'quest', context);
      result = questRewardNotice({ ...completion, character: s.character }, settled.grants,
        settled.levelsGained, s.character.level);
      notices = [...skillNotice(settled), { kind: 'reward', payload: result }];
      break;
    }
    case 'createQuestCommand': {
      const quest = createQuest({ ...args[0], id: id(), source: 'custom', createdAt: timestamp, quests: s.quests });
      s.quests.push(quest);
      result = quest.id;
      break;
    }
    case 'updateQuestCommand': {
      const quest = questById(args[0]);
      const next = editQuest(quest, args[1], s.quests, timestamp, s.completions.some(row => row.questId === quest.id));
      replace(s.quests, next);
      const key = currentPeriodKey(next.recurrence, now);
      const open = key && s.occurrences.find(row => row.questId === quest.id && row.periodKey === key && row.status === 'active');
      if (open) replace(s.occurrences, { ...open, experienceReward: next.experienceReward, goldReward: next.goldReward });
      break;
    }
    case 'archiveQuest': replace(s.quests, archiveQuestRecord(questById(args[0]), timestamp)); break;
    case 'deleteQuest': {
      const quest = questById(args[0]);
      if (!canDeleteQuest(quest, s.quests, s.completions.filter(row => row.questId === quest.id).length)) fail('not_deletable');
      s.quests = s.quests.filter(row => row.id !== quest.id);
      s.occurrences = s.occurrences.filter(row => row.questId !== quest.id);
      break;
    }
    case 'acceptSideQuest': s.quests.push(acceptSideQuestRecord(s.quests, args[0], id(), timestamp)); break;
    case 'allocateAttributes': {
      s.character = allocateAttributePoints(s.character, args[0], timestamp);
      const settled = settlement(s, 'attributes', context);
      notices = achievementNotices(s, settled);
      break;
    }
    case 'saveCharacterAppearance': {
      const next = planAppearanceSave(s, args[0], now).settings;
      assertAllowedOutfit(next.characterAppearance, s.settings, now);
      s.settings = next;
      result = next.characterAppearance;
      break;
    }
    case 'purchaseOutfit':
    case 'checkoutShop':
      result = applyShopOrder(s, name, args, context);
      break;
    case 'reviseCharacterProfile': Object.assign(s, reviseCharacterProfileRecord(s.player, s.character, args[0], timestamp)); break;
    case 'purchaseItem': {
      const purchase = purchaseItemRecord({ player: s.player, inventory: s.inventory, itemId: args[0],
        entryId: args[0], purchasedAt: timestamp });
      s.player = purchase.player;
      s.inventory = purchase.inventory;
      const settled = settlement(s, 'collection', context);
      notices = achievementNotices(s, settled);
      result = s.inventory;
      break;
    }
    case 'purchaseShopCosmetic': {
      const [category, cosmeticId, currency] = args;
      const cosmetic = shopCosmetic(category, cosmeticId);
      if (!cosmetic || !['gold', 'ruby'].includes(currency)) fail('shop_item_not_found');
      const settingsKey = cosmeticOwnershipKeys[category];
      const owned = s.settings[settingsKey] ?? [];
      if (owned.includes(cosmeticId)) fail('shop_already_owned');
      const price = cosmetic.price[currency];
      if (currency === 'gold') {
        if (s.player.gold < price) fail('shop_gold_short');
        s.player = { ...s.player, gold: s.player.gold - price, updatedAt: timestamp };
      } else {
        const shop = { ruby: 0, owned: [], plans: {}, ...(s.settings.wardrobeShop ?? {}) };
        if (shop.ruby < price) fail('shop_ruby_short');
        shop.ruby -= price;
        s.settings.wardrobeShop = shop;
      }
      s.settings[settingsKey] = [...owned, cosmeticId];
      if (category === 'frame') chooseRegularAvatarFrame(s.settings, cosmeticId);
      result = { category, cosmeticId, price, currency };
      break;
    }
    case 'stampCampaignChapter': {
      const [chapterIndex] = args;
      const stamp = stampCampaignChapterSave(s, chapterIndex);
      if (stamp.error) fail(stamp.error);
      s.settings = stamp.settings;
      result = chapterIndex;
      break;
    }
    case 'equipAvatarFrame': {
      const [frameId] = args;
      if (frameId !== null && !ownedAvatarFrame(s.settings, frameId)) fail('shop_item_not_found');
      chooseRegularAvatarFrame(s.settings, frameId);
      result = frameId;
      break;
    }
    case 'equipItem':
    case 'unequipItem': {
      result = name === 'equipItem' ? equipItemRecord(s.inventory, args[0]) : unequipItemRecord(s.inventory, args[0]);
      s.inventory = result.inventory;
      const settled = settlement(s, 'equipment', context);
      notices = achievementNotices(s, settled);
      break;
    }
    case 'raiseSkillRank': {
      const raised = raiseSkillRank(s.character, s.skills, args[0], timestamp);
      s.character = raised.character;
      s.skills = raised.skills;
      break;
    }
    case 'setEquippedActiveSkills': {
      const skillIds = args[0];
      if (!Array.isArray(skillIds) || new Set(skillIds).size !== skillIds.length) fail('skill_equip_invalid');
      if (skillIds.length > MAX_EQUIPPED_ACTIVE_SKILLS) fail('skill_equip_full');
      for (const skillId of skillIds) {
        if (findSkill(skillId)?.category !== 'active' || !ownedSkill(s.skills, skillId)) fail('skill_equip_invalid');
      }
      s.equippedActiveIds = [...skillIds];
      break;
    }
    case 'setAppLanguage':
      if (!['vi', 'en'].includes(args[0])) fail('invalid_language');
      s.settings.language = args[0];
      break;
    default: fail('unknown_command');
  }
  return { snapshot: s, result, notices };
}

export function beginBattle(s) {
  requireSave(s);
  return startCampaignBattle(s.campaignProgress, s.character, s.inventory, s.items, adventureBonus(s.skills), s.skills);
}

export function nextBattleAction(s, battle, action, activeSkillId, roll) {
  if (!battle || battle.outcome !== 'ongoing') fail('battle_over');
  const skillId = action === 'skill' ? (activeSkillId ?? s.equippedActiveIds[0] ?? null) : null;
  if (action === 'skill' && (!skillId || !s.equippedActiveIds.includes(skillId))) fail('skill_equip_invalid');
  return resolveCampaignAction(battle, action, skillId,
    skillId ? (ownedSkill(s.skills, skillId)?.level ?? 1) : 1, roll, adventureBonus(s.skills));
}

export function settleBattle(s, next, expectedRevision, lootRoll, context) {
  requireSave(s);
  if (s.revision !== expectedRevision) fail('stale_battle');
  const stage = findCampaignStage(next.chapterIndex, next.stageIndex);
  if (!stage) fail('campaign_missing');
  const rewards = planCampaignRewards(stage, next.outcome, s.player.gold,
    s.inventory.entries.map(row => row.itemId), s.items.map(row => row.id), lootRoll, adventureBonus(s.skills));
  s.player.updatedAt = context.timestamp;
  const notices = [];
  if (next.outcome === 'defeat') s.player.gold = Math.max(0, s.player.gold - rewards.goldLost);
  if (next.outcome === 'victory') {
    const gained = applyExperience(s.character, rewards.experience);
    Object.assign(s.character, { level: gained.level, experience: gained.experience,
      unspentStatPoints: gained.unspentStatPoints, unspentSkillPoints: gained.unspentSkillPoints,
      updatedAt: context.timestamp });
    s.player.gold += rewards.gold;
    s.player.lifetimeGoldEarned += rewards.gold;
    if (rewards.lootItemId) s.inventory.entries.push({ id: rewards.lootItemId, playerId: s.uid,
      itemId: rewards.lootItemId, quantity: 1, acquiredAt: context.timestamp });
    s.campaignProgress = advanceCampaignProgress(s.campaignProgress, stage, context.timestamp);
    const adventure = planAdventureSkillSync(s.character, s.skills, context.timestamp);
    s.skills = adventure.skills;
    notices.push(...skillNotice(adventure));
  }
  return { snapshot: s, result: next, notices, campaignSession: { battle: next, lastRewards: rewards } };
}
