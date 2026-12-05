import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AVATAR_ICONS } from '@/components/character/avatarIcons';
import { FRAME_VISUALS } from '@/components/character/cosmeticStyles';
import { Monogram } from '@/components/ui/Monogram';
import type { CosmeticAvatarId, FrameId } from '@/domain/types';
import { colors, radius } from '@/theme';

interface CharacterMarkProps {
  name: string;
  avatarId: CosmeticAvatarId | null;
  frameId?: FrameId | null;
}

export function ShopCharacterMark({ name, avatarId, frameId = null }: CharacterMarkProps) {
  if (!avatarId) {
    return <Monogram name={name} />;
  }

  const frame = frameId ? FRAME_VISUALS[frameId] : null;

  return (
    <View
      style={[
        styles.frame,
        frame
          ? {
              borderColor: frame.outerColor,
              borderWidth: 2,
              backgroundColor: colors.surface,
            }
          : null,
      ]}
      accessibilityElementsHidden
    >
      {frame ? (
        <>
          <View
            style={[
              styles.innerRing,
              { borderColor: frame.innerColor, backgroundColor: frame.fillTint },
            ]}
          />
          <View style={[styles.pip, styles.pipTopLeft, { backgroundColor: frame.pipColor }]} />
          <View style={[styles.pip, styles.pipTopRight, { backgroundColor: frame.pipColor }]} />
          <View style={[styles.pip, styles.pipBottomLeft, { backgroundColor: frame.pipColor }]} />
          <View style={[styles.pip, styles.pipBottomRight, { backgroundColor: frame.pipColor }]} />
        </>
      ) : null}
      <Ionicons name={AVATAR_ICONS[avatarId]} size={26} color={colors.goldBright} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 56,
    height: 56,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerRing: {
    position: 'absolute',
    top: 3,
    right: 3,
    bottom: 3,
    left: 3,
    borderWidth: 1,
    borderRadius: 1,
  },
  pip: {
    position: 'absolute',
    width: 5,
    height: 5,
  },
  pipTopLeft: {
    top: -1,
    left: -1,
  },
  pipTopRight: {
    top: -1,
    right: -1,
  },
  pipBottomLeft: {
    bottom: -1,
    left: -1,
  },
  pipBottomRight: {
    bottom: -1,
    right: -1,
  },
});
