import { Ionicons } from '@expo/vector-icons';

import type { BackgroundId, CosmeticTier, FrameId, SkinTier } from '@/domain/types';
import { colors } from '@/theme';

export const SKIN_TIER_COLOR: Record<SkinTier, string> = {
  common: colors.muted,
  uncommon: colors.sage,
  rare: colors.parchment,
  mystic: '#B088D8',
  legendary: colors.goldBright,
};

export const COSMETIC_TIER_COLOR: Record<CosmeticTier, string> = {
  ...SKIN_TIER_COLOR,
  seasonal: '#8ECAE6',
};

export interface FrameVisual {
  outerColor: string;
  innerColor: string;
  fillTint: string;
  pipColor: string;
}

export const FRAME_VISUALS: Record<FrameId, FrameVisual> = {
  gilded_iron: {
    outerColor: colors.lineStrong,
    innerColor: colors.goldDeep,
    fillTint: 'rgba(196, 164, 106, 0.08)',
    pipColor: colors.gold,
  },
  ember_ring: {
    outerColor: '#C86D3B',
    innerColor: colors.goldBright,
    fillTint: 'rgba(200, 109, 59, 0.14)',
    pipColor: colors.goldBright,
  },
  verdigris: {
    outerColor: colors.sage,
    innerColor: colors.gold,
    fillTint: 'rgba(127, 154, 118, 0.14)',
    pipColor: colors.sage,
  },
  crimson_seal: {
    outerColor: colors.danger,
    innerColor: colors.goldBright,
    fillTint: 'rgba(168, 75, 66, 0.16)',
    pipColor: colors.goldBright,
  },
  sovereign_halo: {
    outerColor: colors.goldBright,
    innerColor: colors.gold,
    fillTint: 'rgba(232, 213, 163, 0.16)',
    pipColor: colors.ivory,
  },
  seasonal_eclipse: {
    outerColor: '#8ECAE6',
    innerColor: colors.goldBright,
    fillTint: 'rgba(142, 202, 230, 0.16)',
    pipColor: '#8ECAE6',
  },
};

export interface BackgroundVisual {
  baseColor: string;
  borderColor: string;
  topGlowColor: string;
  horizonColor: string;
  horizonLineColor: string;
  motifIcon: keyof typeof Ionicons.glyphMap;
  motifColor: string;
  showStars?: boolean;
}

export const BACKGROUND_VISUALS: Record<BackgroundId, BackgroundVisual> = {
  ashwood_mist: {
    baseColor: '#161410',
    borderColor: colors.lineStrong,
    topGlowColor: 'rgba(196, 164, 106, 0.12)',
    horizonColor: 'rgba(140, 110, 58, 0.16)',
    horizonLineColor: 'rgba(196, 164, 106, 0.28)',
    motifIcon: 'leaf',
    motifColor: 'rgba(196, 164, 106, 0.1)',
  },
  ember_hearth: {
    baseColor: '#1D130F',
    borderColor: '#7A472C',
    topGlowColor: 'rgba(200, 109, 59, 0.16)',
    horizonColor: 'rgba(200, 109, 59, 0.22)',
    horizonLineColor: 'rgba(232, 213, 163, 0.28)',
    motifIcon: 'flame',
    motifColor: 'rgba(224, 130, 74, 0.13)',
  },
  moonlit_vale: {
    baseColor: '#111816',
    borderColor: '#486050',
    topGlowColor: 'rgba(127, 154, 118, 0.14)',
    horizonColor: 'rgba(127, 154, 118, 0.18)',
    horizonLineColor: 'rgba(180, 206, 174, 0.25)',
    motifIcon: 'moon',
    motifColor: 'rgba(180, 206, 174, 0.13)',
  },
  crimson_keep: {
    baseColor: '#1D1112',
    borderColor: '#7A3833',
    topGlowColor: 'rgba(168, 75, 66, 0.18)',
    horizonColor: 'rgba(168, 75, 66, 0.2)',
    horizonLineColor: 'rgba(196, 164, 106, 0.34)',
    motifIcon: 'shield',
    motifColor: 'rgba(208, 96, 86, 0.13)',
  },
  starfall_vault: {
    baseColor: '#12131E',
    borderColor: '#5B5478',
    topGlowColor: 'rgba(130, 122, 184, 0.18)',
    horizonColor: 'rgba(196, 164, 106, 0.16)',
    horizonLineColor: 'rgba(232, 213, 163, 0.35)',
    motifIcon: 'sparkles',
    motifColor: 'rgba(232, 213, 163, 0.14)',
    showStars: true,
  },
  seasonal_solstice: {
    baseColor: '#101822',
    borderColor: '#6999B2',
    topGlowColor: 'rgba(142, 202, 230, 0.18)',
    horizonColor: 'rgba(142, 202, 230, 0.2)',
    horizonLineColor: 'rgba(232, 213, 163, 0.36)',
    motifIcon: 'snow',
    motifColor: 'rgba(142, 202, 230, 0.16)',
    showStars: true,
  },
};
