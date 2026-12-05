import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import {
  BACKGROUND_VISUALS,
  type BackgroundVisual,
} from '@/components/character/cosmeticStyles';
import { Panel } from '@/components/ui/Panel';
import type { BackgroundId } from '@/domain/types';
import { colors, radius } from '@/theme';

function BackgroundArt({ visual, compact = false }: { visual: BackgroundVisual; compact?: boolean }) {
  return (
    <View style={styles.artLayer} pointerEvents="none">
      <View style={[styles.topGlow, { backgroundColor: visual.topGlowColor }]} />
      <View style={[styles.horizon, { backgroundColor: visual.horizonColor }]} />
      <View style={[styles.horizonLine, { backgroundColor: visual.horizonLineColor }]} />
      {visual.showStars ? (
        <>
          <View style={[styles.star, { top: 10, left: '22%' }]} />
          <View style={[styles.star, { top: 18, left: '54%' }]} />
          <View style={[styles.star, { top: 12, left: '76%' }]} />
          <View style={[styles.starSmall, { top: 28, left: '38%' }]} />
        </>
      ) : null}
      <View style={[styles.motif, compact ? styles.motifCompact : null]}>
        <Ionicons
          name={visual.motifIcon}
          size={compact ? 28 : 68}
          color={visual.motifColor}
        />
      </View>
    </View>
  );
}

interface CharacterCardPanelProps {
  backgroundId?: BackgroundId | null;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Character identity card that renders the optional equipped background behind content. */
export function CharacterCardPanel({
  backgroundId = null,
  children,
  style,
}: CharacterCardPanelProps) {
  const visual = backgroundId ? BACKGROUND_VISUALS[backgroundId] : null;

  return (
    <Panel
      style={[
        style,
        visual
          ? {
              backgroundColor: visual.baseColor,
              borderColor: visual.borderColor,
            }
          : null,
      ]}
    >
      {visual ? <BackgroundArt visual={visual} /> : null}
      {children}
    </Panel>
  );
}

/** Miniature swatch for previewing a character box background in Shop or ProfileEditor. */
export function BackgroundSwatch({ backgroundId }: { backgroundId: BackgroundId }) {
  const visual = BACKGROUND_VISUALS[backgroundId];
  return (
    <View
      style={[
        styles.swatch,
        {
          backgroundColor: visual.baseColor,
          borderColor: visual.borderColor,
        },
      ]}
      accessibilityElementsHidden
    >
      <BackgroundArt visual={visual} compact />
    </View>
  );
}

const styles = StyleSheet.create({
  artLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '42%',
  },
  horizon: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '38%',
  },
  horizonLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '38%',
    height: 1,
  },
  motif: {
    position: 'absolute',
    right: 14,
    bottom: 10,
  },
  motifCompact: {
    right: 6,
    bottom: 4,
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.goldBright,
    opacity: 0.45,
  },
  starSmall: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.ivory,
    opacity: 0.35,
  },
  swatch: {
    width: 56,
    height: 44,
    borderRadius: radius.xs,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
