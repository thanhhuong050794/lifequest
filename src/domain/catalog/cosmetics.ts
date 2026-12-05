import { z } from 'zod';

import {
  SHOP_BACKGROUND_IDS,
  SHOP_FRAME_IDS,
  SKIN_TIERS,
  type ShopBackgroundId,
  type ShopFrameId,
  type SkinTier,
} from '@/domain/types';

export const SKIN_TIER_PRICES: Record<SkinTier, number> = {
  common: 45,
  uncommon: 90,
  rare: 140,
  mystic: 210,
  legendary: 300,
};

export interface ShopCosmeticDefinition<TId extends string> {
  id: TId;
  tier: SkinTier;
  price: number;
}

const frameSchema = z.object({
  id: z.enum(SHOP_FRAME_IDS),
  tier: z.enum(SKIN_TIERS),
  price: z.number().int().positive(),
});

const backgroundSchema = z.object({
  id: z.enum(SHOP_BACKGROUND_IDS),
  tier: z.enum(SKIN_TIERS),
  price: z.number().int().positive(),
});

function frame(id: ShopFrameId, tier: SkinTier): ShopCosmeticDefinition<ShopFrameId> {
  return frameSchema.parse({ id, tier, price: SKIN_TIER_PRICES[tier] });
}

function background(
  id: ShopBackgroundId,
  tier: SkinTier,
): ShopCosmeticDefinition<ShopBackgroundId> {
  return backgroundSchema.parse({ id, tier, price: SKIN_TIER_PRICES[tier] });
}

export const SHOP_FRAMES: readonly ShopCosmeticDefinition<ShopFrameId>[] = [
  frame('ember_ring', 'common'),
  frame('verdigris', 'uncommon'),
  frame('crimson_seal', 'mystic'),
  frame('sovereign_halo', 'legendary'),
];

export const SHOP_BACKGROUNDS: readonly ShopCosmeticDefinition<ShopBackgroundId>[] = [
  background('ember_hearth', 'common'),
  background('moonlit_vale', 'uncommon'),
  background('crimson_keep', 'rare'),
  background('starfall_vault', 'legendary'),
];

const FRAME_BY_ID = new Map<string, ShopCosmeticDefinition<ShopFrameId>>(
  SHOP_FRAMES.map((entry) => [entry.id, entry]),
);

const BACKGROUND_BY_ID = new Map<string, ShopCosmeticDefinition<ShopBackgroundId>>(
  SHOP_BACKGROUNDS.map((entry) => [entry.id, entry]),
);

export function findShopFrame(frameId: string): ShopCosmeticDefinition<ShopFrameId> | undefined {
  return FRAME_BY_ID.get(frameId);
}

export function isShopFrameId(value: string): value is ShopFrameId {
  return FRAME_BY_ID.has(value);
}

export function findShopBackground(
  backgroundId: string,
): ShopCosmeticDefinition<ShopBackgroundId> | undefined {
  return BACKGROUND_BY_ID.get(backgroundId);
}

export function isShopBackgroundId(value: string): value is ShopBackgroundId {
  return BACKGROUND_BY_ID.has(value);
}
