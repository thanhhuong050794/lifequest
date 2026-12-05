import {
  findShopBackground,
  findShopFrame,
  isShopBackgroundId,
  isShopFrameId,
  type ShopCosmeticDefinition,
} from '@/domain/catalog/cosmetics';
import { DomainError } from '@/domain/errors';
import {
  BACKGROUND_IDS,
  FRAME_IDS,
  SEASONAL_BACKGROUND_IDS,
  SEASONAL_FRAME_IDS,
  SHOP_BACKGROUND_IDS,
  SHOP_FRAME_IDS,
  STARTER_BACKGROUND_ID,
  STARTER_FRAME_ID,
  type BackgroundId,
  type FrameId,
  type Player,
  type ShopBackgroundId,
  type ShopFrameId,
  type UnlockedBackgroundId,
  type UnlockedFrameId,
} from '@/domain/types';

function parseOwnedList<TId extends string>(raw: string | null, validIds: readonly TId[]): TId[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const seen = new Set<TId>();
    for (const entry of parsed) {
      if (typeof entry === 'string' && (validIds as readonly string[]).includes(entry)) {
        seen.add(entry as TId);
      }
    }
    return [...seen];
  } catch {
    return [];
  }
}

function purchaseCosmetic<TOwned extends string, TShop extends TOwned>(input: {
  player: Player;
  ownedIds: readonly TOwned[];
  cosmeticId: string;
  purchasedAt: string;
  find: (id: string) => ShopCosmeticDefinition<TShop> | undefined;
  unknownError: string;
}): { player: Player; ownedIds: TOwned[]; cosmeticId: TShop } {
  const entry = input.find(input.cosmeticId);
  if (!entry) {
    throw new DomainError(input.unknownError);
  }
  if (input.ownedIds.includes(entry.id)) {
    throw new DomainError('already_owned');
  }
  if (input.player.gold < entry.price) {
    throw new DomainError('gold_short');
  }
  return {
    cosmeticId: entry.id,
    ownedIds: [...input.ownedIds, entry.id],
    player: {
      ...input.player,
      gold: input.player.gold - entry.price,
      updatedAt: input.purchasedAt,
    },
  };
}

export function parseOwnedShopFrames(raw: string | null): UnlockedFrameId[] {
  return parseOwnedList<UnlockedFrameId>(raw, [...SHOP_FRAME_IDS, ...SEASONAL_FRAME_IDS]);
}

export function parseOwnedShopBackgrounds(raw: string | null): UnlockedBackgroundId[] {
  return parseOwnedList<UnlockedBackgroundId>(raw, [
    ...SHOP_BACKGROUND_IDS,
    ...SEASONAL_BACKGROUND_IDS,
  ]);
}

export function availableFrameChoices(
  ownedUnlockFrames: readonly UnlockedFrameId[],
  equippedFrameId: FrameId | null,
): FrameId[] {
  const choices: FrameId[] = [STARTER_FRAME_ID];
  for (const id of [...SHOP_FRAME_IDS, ...SEASONAL_FRAME_IDS]) {
    if (ownedUnlockFrames.includes(id) || equippedFrameId === id) {
      choices.push(id);
    }
  }
  return choices;
}

export function availableBackgroundChoices(
  ownedUnlockBackgrounds: readonly UnlockedBackgroundId[],
  equippedBackgroundId: BackgroundId | null,
): BackgroundId[] {
  const choices: BackgroundId[] = [STARTER_BACKGROUND_ID];
  for (const id of [...SHOP_BACKGROUND_IDS, ...SEASONAL_BACKGROUND_IDS]) {
    if (ownedUnlockBackgrounds.includes(id) || equippedBackgroundId === id) {
      choices.push(id);
    }
  }
  return choices;
}

function isUnlockedCosmeticId<T extends string>(
  value: string,
  allUnlocked: readonly T[],
): value is T {
  return (allUnlocked as readonly string[]).includes(value);
}

export function resolveEquippedFrame(
  rawSetting: string | null,
  ownedUnlockFrames: readonly UnlockedFrameId[],
): FrameId | null {
  if (rawSetting === null) {
    return STARTER_FRAME_ID;
  }
  if (rawSetting === '') {
    return null;
  }
  if (rawSetting === STARTER_FRAME_ID) {
    return STARTER_FRAME_ID;
  }
  const allUnlockable: readonly UnlockedFrameId[] = [...SHOP_FRAME_IDS, ...SEASONAL_FRAME_IDS];
  if (isUnlockedCosmeticId(rawSetting, allUnlockable) && ownedUnlockFrames.includes(rawSetting)) {
    return rawSetting;
  }
  return STARTER_FRAME_ID;
}

export function resolveEquippedBackground(
  rawSetting: string | null,
  ownedUnlockBackgrounds: readonly UnlockedBackgroundId[],
): BackgroundId | null {
  if (rawSetting === null) {
    return STARTER_BACKGROUND_ID;
  }
  if (rawSetting === '') {
    return null;
  }
  if (rawSetting === STARTER_BACKGROUND_ID) {
    return STARTER_BACKGROUND_ID;
  }
  const allUnlockable: readonly UnlockedBackgroundId[] = [
    ...SHOP_BACKGROUND_IDS,
    ...SEASONAL_BACKGROUND_IDS,
  ];
  if (
    isUnlockedCosmeticId(rawSetting, allUnlockable) &&
    ownedUnlockBackgrounds.includes(rawSetting)
  ) {
    return rawSetting;
  }
  return STARTER_BACKGROUND_ID;
}

export function validateFrameSelection(
  frameId: FrameId | null,
  ownedUnlockFrames: readonly UnlockedFrameId[],
): FrameId | null {
  if (frameId === null) {
    return null;
  }
  if (!(FRAME_IDS as readonly string[]).includes(frameId)) {
    throw new DomainError('frame_unknown');
  }
  if (frameId !== STARTER_FRAME_ID && !ownedUnlockFrames.includes(frameId)) {
    throw new DomainError('not_owned');
  }
  return frameId;
}

export function validateBackgroundSelection(
  backgroundId: BackgroundId | null,
  ownedUnlockBackgrounds: readonly UnlockedBackgroundId[],
): BackgroundId | null {
  if (backgroundId === null) {
    return null;
  }
  if (!(BACKGROUND_IDS as readonly string[]).includes(backgroundId)) {
    throw new DomainError('background_unknown');
  }
  if (backgroundId !== STARTER_BACKGROUND_ID && !ownedUnlockBackgrounds.includes(backgroundId)) {
    throw new DomainError('not_owned');
  }
  return backgroundId;
}

export function purchaseFrameRecord(input: {
  player: Player;
  ownedFrameIds: readonly UnlockedFrameId[];
  frameId: string;
  purchasedAt: string;
}): { player: Player; ownedFrameIds: UnlockedFrameId[]; frameId: ShopFrameId } {
  const result = purchaseCosmetic<UnlockedFrameId, ShopFrameId>({
    player: input.player,
    ownedIds: input.ownedFrameIds,
    cosmeticId: input.frameId,
    purchasedAt: input.purchasedAt,
    find: findShopFrame,
    unknownError: 'frame_unknown',
  });
  return {
    player: result.player,
    ownedFrameIds: result.ownedIds,
    frameId: result.cosmeticId,
  };
}

export function purchaseBackgroundRecord(input: {
  player: Player;
  ownedBackgroundIds: readonly UnlockedBackgroundId[];
  backgroundId: string;
  purchasedAt: string;
}): {
  player: Player;
  ownedBackgroundIds: UnlockedBackgroundId[];
  backgroundId: ShopBackgroundId;
} {
  const result = purchaseCosmetic<UnlockedBackgroundId, ShopBackgroundId>({
    player: input.player,
    ownedIds: input.ownedBackgroundIds,
    cosmeticId: input.backgroundId,
    purchasedAt: input.purchasedAt,
    find: findShopBackground,
    unknownError: 'background_unknown',
  });
  return {
    player: result.player,
    ownedBackgroundIds: result.ownedIds,
    backgroundId: result.cosmeticId,
  };
}

export { isShopBackgroundId, isShopFrameId };
