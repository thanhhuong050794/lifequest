import { getDatabase } from '@/data/db/client';
import { getCharacterByPlayerId } from '@/data/repositories/characterRepository';
import { getPlayer, savePlayer } from '@/data/repositories/playerRepository';
import { getSetting, setSetting } from '@/data/repositories/settingsRepository';
import { DomainError } from '@/domain/errors';
import { parseOwnedShopAvatars, purchaseAvatarRecord } from '@/domain/services/avatarService';
import {
  parseOwnedShopBackgrounds,
  parseOwnedShopFrames,
  purchaseBackgroundRecord,
  purchaseFrameRecord,
} from '@/domain/services/cosmeticService';
import type {
  Character,
  Player,
  UnlockedAvatarId,
  UnlockedBackgroundId,
  UnlockedFrameId,
} from '@/domain/types';
import { nowIso } from '@/lib/time';
import { usePlayerStore } from '@/stores/playerStore';
import { useShopStore } from '@/stores/shopStore';

export const OWNED_AVATARS_SETTING_KEY = 'owned_avatars';
export const EQUIPPED_SHOP_AVATAR_SETTING_KEY = 'equipped_shop_avatar';
export const OWNED_FRAMES_SETTING_KEY = 'owned_frames';
export const EQUIPPED_FRAME_SETTING_KEY = 'equipped_frame';
export const OWNED_BACKGROUNDS_SETTING_KEY = 'owned_backgrounds';
export const EQUIPPED_BACKGROUND_SETTING_KEY = 'equipped_background';

async function purchaseSettingCosmetic<TId extends string>(options: {
  settingKey: string;
  parseOwned: (raw: string | null) => TId[];
  runPurchase: (player: Player, ownedIds: TId[], purchasedAt: string) => {
    player: Player;
    ownedIds: TId[];
  };
  publishOwned: (ownedIds: TId[]) => void;
}): Promise<TId[]> {
  const db = await getDatabase();
  const purchasedAt = nowIso();
  const currentCharacter = usePlayerStore.getState().character;
  const published: {
    player: Player | null;
    character: Character | null;
    ownedIds: TId[] | null;
  } = {
    player: null,
    character: null,
    ownedIds: null,
  };

  await db.withTransactionAsync(async () => {
    const player = await getPlayer();
    const character = currentCharacter ?? (await getCharacterByPlayerId(player.id));
    const ownedRaw = await getSetting(options.settingKey);
    const ownedIds = options.parseOwned(ownedRaw);
    const result = options.runPurchase(player, ownedIds, purchasedAt);
    await savePlayer(result.player);
    await setSetting(options.settingKey, JSON.stringify(result.ownedIds));
    published.player = result.player;
    published.character = character;
    published.ownedIds = result.ownedIds;
  });

  if (!published.player || !published.character || !published.ownedIds) {
    throw new DomainError('not_found');
  }

  usePlayerStore.getState().setProfile(published.player, published.character);
  options.publishOwned(published.ownedIds);
  return published.ownedIds;
}

/** Buy one shop avatar. Deducts gold and persists the unlock together. */
export function purchaseShopAvatar(avatarId: string): Promise<UnlockedAvatarId[]> {
  return purchaseSettingCosmetic({
    settingKey: OWNED_AVATARS_SETTING_KEY,
    parseOwned: parseOwnedShopAvatars,
    runPurchase: (player, ownedAvatarIds, purchasedAt) => {
      const result = purchaseAvatarRecord({ player, ownedAvatarIds, avatarId, purchasedAt });
      return { player: result.player, ownedIds: result.ownedAvatarIds };
    },
    publishOwned: (ids) => useShopStore.getState().setOwnedAvatars(ids),
  });
}

/** Buy one avatar frame. Deducts gold and persists the unlock together. */
export function purchaseShopFrame(frameId: string): Promise<UnlockedFrameId[]> {
  return purchaseSettingCosmetic({
    settingKey: OWNED_FRAMES_SETTING_KEY,
    parseOwned: parseOwnedShopFrames,
    runPurchase: (player, ownedFrameIds, purchasedAt) => {
      const result = purchaseFrameRecord({ player, ownedFrameIds, frameId, purchasedAt });
      return { player: result.player, ownedIds: result.ownedFrameIds };
    },
    publishOwned: (ids) => useShopStore.getState().setOwnedFrames(ids),
  });
}

/** Buy one character box background. Deducts gold and persists the unlock together. */
export function purchaseShopBackground(backgroundId: string): Promise<UnlockedBackgroundId[]> {
  return purchaseSettingCosmetic({
    settingKey: OWNED_BACKGROUNDS_SETTING_KEY,
    parseOwned: parseOwnedShopBackgrounds,
    runPurchase: (player, ownedBackgroundIds, purchasedAt) => {
      const result = purchaseBackgroundRecord({
        player,
        ownedBackgroundIds,
        backgroundId,
        purchasedAt,
      });
      return { player: result.player, ownedIds: result.ownedBackgroundIds };
    },
    publishOwned: (ids) => useShopStore.getState().setOwnedBackgrounds(ids),
  });
}
