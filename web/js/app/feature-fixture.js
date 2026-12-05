import { createFixture } from './fixture.js';
import { loadDomain } from '../features/shared/domain.js';

/** UI integration fixture. All game arithmetic delegates to Agent 1's domain. */
export async function createFeatureFixture({ domain = null, seed = false, ...options } = {}) {
  const d = domain ?? await loadDomain(), fixture = createFixture(options);
  const get = () => fixture.stores.getState().game;
  const now = () => new Date().toISOString();
  const commit = (patch) => { const game = { ...get(), ...patch, revision: get().revision + 1 }; fixture.replaceSnapshot(game); return game; };
  function prepare() {
    const game = get(); if (!game) return;
    const seeded = seed && !game.settings.fixtureSeeded;
    const character = seeded ? { ...game.character, level: 10, unspentSkillPoints: 18, unspentStatPoints: 9 } : game.character;
    const equipment = { playerId: game.player.id, weaponItemId: null, armorItemId: null, accessoryItemId: null, ...game.inventory.equipment };
    const skills = [...game.skills, ...d.skillService.planAdventureUnlocks(character, game.skills, now())];
    commit({ character, ...(seeded ? { player: { ...game.player, gold: 600, lifetimeGoldEarned: 600 }, settings: { ...game.settings, fixtureSeeded: true } } : {}), skills,
      items: d.items.EQUIPMENT_CATALOG.map((item) => ({ id: item.id, name: item.id, description: '', slot: item.slot, rarity: item.rarity, statBonuses: item.statBonuses, goldValue: item.price })),
      inventory: { ...game.inventory, equipment }, campaignProgress: game.campaignProgress ?? d.combat.defaultCampaignProgress(game.player.id, now()) });
  }
  const create = fixture.commands.createCharacter;
  const authenticate = fixture.auth.signIn, register = fixture.auth.register;
  fixture.auth.signIn = async (input) => { await authenticate(input); prepare(); };
  fixture.auth.register = async (input) => { await register(input); prepare(); };
  fixture.commands = { ...fixture.commands,
    createCharacter: async (input) => { await create(input); prepare(); return get(); },
    allocateAttributes: async (spend) => { commit({ character: d.characterService.allocateAttributePoints(get().character, spend, now()) }); },
    reviseCharacterProfile: async (input) => { const result = d.characterService.reviseCharacterProfileRecord(get().player, get().character, input, now()); commit(result); },
    raiseSkillRank: async (id) => { commit(d.skillService.raiseSkillRank(get().character, get().skills, id, now())); },
    setEquippedActiveSkills: async (ids) => {
      let next = []; for (const id of ids) next = d.skillService.equipActiveSkill(get().skills, next, id);
      if (new Set(ids).size !== ids.length) throw Object.assign(new Error('skill_equip_invalid'), { code: 'skill_equip_invalid' });
      commit({ equippedActiveIds: next });
    },
    purchaseItem: async (id) => { const result = d.equipment.purchaseItemRecord({ player: get().player, inventory: get().inventory, itemId: id, entryId: crypto.randomUUID(), purchasedAt: now() }); commit({ player: result.player, inventory: result.inventory }); return result.inventory; },
    equipItem: async (id) => { const result = d.equipment.equipItemRecord(get().inventory, id); commit({ inventory: result.inventory }); return result; },
    unequipItem: async (slot) => { const result = d.equipment.unequipItemRecord(get().inventory, slot); commit({ inventory: result.inventory }); return result; },
    startCampaignBattle: async () => {
      const game = get(), battle = d.combat.startCampaignBattle(game.campaignProgress, game.character, game.inventory, game.items, d.skillService.adventureBonus(game.skills), game.skills);
      fixture.setCampaignSession({ battle, lastRewards: null }); return battle;
    },
    performCampaignAction: async (action, selected) => {
      const state = fixture.stores.getState(), game = get(), current = state.campaignSession?.battle;
      const id = action === 'skill' ? selected ?? game.equippedActiveIds[0] : null;
      if (action === 'skill' && !game.equippedActiveIds.includes(id)) throw Object.assign(new Error('skill_equip_invalid'), { code: 'skill_equip_invalid' });
      const bonus = d.skillService.adventureBonus(game.skills), rank = game.skills.find((row) => row.skillId === id)?.level ?? 1;
      const next = d.combat.resolveCampaignAction(current, action, id, rank, .25, bonus);
      let rewards = null;
      if (next.outcome !== 'ongoing') {
        const stage = d.campaign.findCampaignStage(next.chapterIndex, next.stageIndex);
        rewards = d.combat.planCampaignRewards(stage, next.outcome, game.player.gold, game.inventory.entries.map((row) => row.itemId), d.items.EQUIPMENT_CATALOG.map((item) => item.id), .8, bonus);
        if (next.outcome === 'victory') {
          const gained = d.levelService.applyExperience(game.character, rewards.experience);
          commit({ player: { ...game.player, gold: game.player.gold + rewards.gold, lifetimeGoldEarned: game.player.lifetimeGoldEarned + rewards.gold }, character: { ...game.character, level: gained.level, experience: gained.experience, unspentStatPoints: gained.unspentStatPoints, unspentSkillPoints: gained.unspentSkillPoints }, campaignProgress: d.combat.advanceCampaignProgress(game.campaignProgress, stage, now()) });
        } else if (next.outcome === 'defeat') commit({ player: { ...game.player, gold: game.player.gold - rewards.goldLost } });
      }
      fixture.setCampaignSession({ battle: next, lastRewards: rewards }); return next;
    },
  };
  fixture.bootstrapGame = async () => prepare();
  return fixture;
}
