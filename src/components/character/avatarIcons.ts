import { Ionicons } from '@expo/vector-icons';

import type { CosmeticAvatarId } from '@/domain/types';

export const AVATAR_ICONS = {
  crest: 'ribbon',
  wolf: 'paw',
  raven: 'eye',
  flame: 'flame',
  moon: 'moon',
  stag: 'leaf',
  phoenix: 'sparkles',
  tempest: 'thunderstorm',
  astral: 'planet',
  prism: 'diamond',
  sovereign: 'trophy',
  frostbound: 'snow',
  eclipse: 'contrast',
} as const satisfies Record<CosmeticAvatarId, keyof typeof Ionicons.glyphMap>;
