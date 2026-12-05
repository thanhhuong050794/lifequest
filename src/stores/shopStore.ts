import { create } from 'zustand';

import {
  STARTER_BACKGROUND_ID,
  STARTER_FRAME_ID,
  type BackgroundId,
  type FrameId,
  type UnlockedAvatarId,
  type UnlockedBackgroundId,
  type UnlockedFrameId,
} from '@/domain/types';

interface ShopStore {
  ownedAvatars: UnlockedAvatarId[];
  ownedFrames: UnlockedFrameId[];
  ownedBackgrounds: UnlockedBackgroundId[];
  equippedFrameId: FrameId | null;
  equippedBackgroundId: BackgroundId | null;
  setOwnedAvatars: (ownedAvatars: UnlockedAvatarId[]) => void;
  setOwnedFrames: (ownedFrames: UnlockedFrameId[]) => void;
  setOwnedBackgrounds: (ownedBackgrounds: UnlockedBackgroundId[]) => void;
  setEquippedCosmetics: (frameId: FrameId | null, backgroundId: BackgroundId | null) => void;
}

export const useShopStore = create<ShopStore>((set) => ({
  ownedAvatars: [],
  ownedFrames: [],
  ownedBackgrounds: [],
  equippedFrameId: STARTER_FRAME_ID,
  equippedBackgroundId: STARTER_BACKGROUND_ID,
  setOwnedAvatars: (ownedAvatars) => set({ ownedAvatars }),
  setOwnedFrames: (ownedFrames) => set({ ownedFrames }),
  setOwnedBackgrounds: (ownedBackgrounds) => set({ ownedBackgrounds }),
  setEquippedCosmetics: (equippedFrameId, equippedBackgroundId) =>
    set({ equippedFrameId, equippedBackgroundId }),
}));
