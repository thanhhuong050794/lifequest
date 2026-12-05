import { z } from 'zod';

import { SKIN_TIER_PRICES } from '@/domain/catalog/cosmetics';
import { SHOP_AVATAR_IDS, SKIN_TIERS, type ShopAvatarId, type SkinTier } from '@/domain/types';

/** Fixed shop avatar catalog. Display names and blurbs live in src/locales. */
export interface ShopAvatarDefinition {
  id: ShopAvatarId;
  tier: SkinTier;
  price: number;
}

const definitionSchema = z.object({
  id: z.enum(SHOP_AVATAR_IDS),
  tier: z.enum(SKIN_TIERS),
  price: z.number().int().positive(),
});

function avatar(id: ShopAvatarId, tier: SkinTier): ShopAvatarDefinition {
  return definitionSchema.parse({ id, tier, price: SKIN_TIER_PRICES[tier] });
}

export const SHOP_AVATARS: readonly ShopAvatarDefinition[] = [
  avatar('phoenix', 'common'),
  avatar('tempest', 'uncommon'),
  avatar('astral', 'rare'),
  avatar('prism', 'mystic'),
  avatar('sovereign', 'legendary'),
];

const BY_ID = new Map<string, ShopAvatarDefinition>(
  SHOP_AVATARS.map((entry) => [entry.id, entry]),
);

export function findShopAvatar(avatarId: string): ShopAvatarDefinition | undefined {
  return BY_ID.get(avatarId);
}

export function isShopAvatarId(value: string): value is ShopAvatarId {
  return BY_ID.has(value);
}
