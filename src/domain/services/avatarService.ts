import { findShopAvatar } from '@/domain/catalog/avatars';
import { DomainError } from '@/domain/errors';
import {
  SEASONAL_AVATAR_IDS,
  SHOP_AVATAR_IDS,
  STARTER_AVATAR_IDS,
  type CosmeticAvatarId,
  type Player,
  type ShopAvatarId,
  type UnlockedAvatarId,
} from '@/domain/types';

export function ownsShopAvatar(
  ownedAvatarIds: readonly UnlockedAvatarId[],
  avatarId: ShopAvatarId,
): boolean {
  return ownedAvatarIds.includes(avatarId);
}

export function parseOwnedShopAvatars(raw: string | null): UnlockedAvatarId[] {
  if (!raw) {
    return [];
  }
  const allowed: readonly string[] = [...SHOP_AVATAR_IDS, ...SEASONAL_AVATAR_IDS];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid = new Set<UnlockedAvatarId>();
    for (const entry of parsed) {
      if (typeof entry === 'string' && allowed.includes(entry)) {
        valid.add(entry as UnlockedAvatarId);
      }
    }
    return [...valid];
  } catch {
    return [];
  }
}

export function availableAvatarChoices(
  ownedUnlockAvatars: readonly UnlockedAvatarId[],
  currentAvatarId: CosmeticAvatarId | null,
): CosmeticAvatarId[] {
  const choices: CosmeticAvatarId[] = [...STARTER_AVATAR_IDS];
  for (const id of [...SHOP_AVATAR_IDS, ...SEASONAL_AVATAR_IDS]) {
    if (ownedUnlockAvatars.includes(id) || currentAvatarId === id) {
      choices.push(id);
    }
  }
  return choices;
}

export interface PurchaseAvatarResult {
  player: Player;
  ownedAvatarIds: UnlockedAvatarId[];
  avatarId: ShopAvatarId;
}

/** Buy one shop avatar. Gold drops by the catalog price; each avatar can be bought once. */
export function purchaseAvatarRecord(input: {
  player: Player;
  ownedAvatarIds: readonly UnlockedAvatarId[];
  avatarId: string;
  purchasedAt: string;
}): PurchaseAvatarResult {
  const entry = findShopAvatar(input.avatarId);
  if (!entry) {
    throw new DomainError('avatar_unknown');
  }
  if (ownsShopAvatar(input.ownedAvatarIds, entry.id)) {
    throw new DomainError('already_owned');
  }
  if (input.player.gold < entry.price) {
    throw new DomainError('gold_short');
  }

  return {
    avatarId: entry.id,
    ownedAvatarIds: [...input.ownedAvatarIds, entry.id],
    player: {
      ...input.player,
      gold: input.player.gold - entry.price,
      updatedAt: input.purchasedAt,
    },
  };
}
