import { parseOwnedShopAvatars } from '@/domain/services/avatarService';
import { parseOwnedShopFrames, parseOwnedShopBackgrounds } from '@/domain/services/cosmeticService';
import { OWNED_AVATARS_SETTING_KEY, OWNED_FRAMES_SETTING_KEY, OWNED_BACKGROUNDS_SETTING_KEY } from '@/game/commands/purchaseShopAvatar';
import { useShopStore } from '@/stores/shopStore';
import {
  getCharacterByPlayerId,
  listCharacterSkills,
  listEquippedActiveSkills,
} from '@/data/repositories/characterRepository';
import { getInventory, listItems } from '@/data/repositories/inventoryRepository';
import { findPlayer } from '@/data/repositories/playerRepository';
import { listUnlockedAchievements } from '@/data/repositories/progressRepository';
import { getSetting } from '@/data/repositories/settingsRepository';
import { assignSystemQuests } from '@/game/commands/assignSystemQuests';
import { loadCampaignProgress } from '@/game/commands/loadCampaignProgress';
import { syncAdventureSkills } from '@/game/skills/syncAdventureSkills';
import { applySavedLanguage, i18n, isAppLanguage } from '@/i18n';
import { nowIso } from '@/lib/time';
import { useInventoryStore } from '@/stores/inventoryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useProgressStore } from '@/stores/progressStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSkillStore } from '@/stores/skillStore';

let bootstrapPromise: Promise<void> | null = null;

async function bootstrapOnce(): Promise<void> {
  const player = await findPlayer();
  if (!player || !player.onboardingCompleted) {
    useSessionStore.getState().setNeedsOnboarding(true);
    return;
  }

  try {
    const savedLanguage = await getSetting('language');
    if (isAppLanguage(savedLanguage)) {
      await applySavedLanguage(savedLanguage);
    } else if (isAppLanguage(i18n.language)) {
      useSettingsStore.getState().setLanguage(i18n.language);
    }
  } catch {
    if (isAppLanguage(i18n.language)) {
      useSettingsStore.getState().setLanguage(i18n.language);
    }
  }

  const [character, inventory, items, unlockedAchievements] = await Promise.all([
    getCharacterByPlayerId(player.id),
    getInventory(player.id),
    listItems(),
    listUnlockedAchievements(player.id),
  ]);
  const [avatarsRaw, framesRaw, backgroundsRaw] = await Promise.all([
    getSetting(OWNED_AVATARS_SETTING_KEY),
    getSetting(OWNED_FRAMES_SETTING_KEY),
    getSetting(OWNED_BACKGROUNDS_SETTING_KEY),
  ]);
  useShopStore.getState().setOwnedAvatars(parseOwnedShopAvatars(avatarsRaw));
  useShopStore.getState().setOwnedFrames(parseOwnedShopFrames(framesRaw));
  useShopStore.getState().setOwnedBackgrounds(parseOwnedShopBackgrounds(backgroundsRaw));
  await assignSystemQuests();

  const ownedSkills = await listCharacterSkills(character.id);
  const adventure = await syncAdventureSkills(character, ownedSkills, nowIso());
  const equippedActiveIds = await listEquippedActiveSkills(character.id);

  usePlayerStore.getState().setProfile(player, character);
  useSkillStore.getState().setSkills(adventure.skills);
  useSkillStore.getState().setEquippedActiveIds(equippedActiveIds);
  useInventoryStore.getState().setInventory(inventory, items);
  useProgressStore.getState().setUnlocked(unlockedAchievements);
  await loadCampaignProgress();
  useSessionStore.getState().setNeedsOnboarding(false);
}

export function bootstrapGame(): Promise<void> {
  bootstrapPromise ??= bootstrapOnce().catch((error: unknown) => {
    bootstrapPromise = null;
    throw error;
  });
  return bootstrapPromise;
}

export function resetBootstrap(): void {
  bootstrapPromise = null;
}
