import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AVATAR_ICONS } from '@/components/character/avatarIcons';
import { BackgroundSwatch } from '@/components/character/CharacterCardPanel';
import { ShopCharacterMark } from './ShopCharacterMark';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { SKIN_TIER_COLOR } from '@/components/character/cosmeticStyles';
import { DestinationHeader } from '@/components/layout/DestinationHeader';
import {
  Badge,
  Button,
  CoinMark,
  InlineFeedback,
  Panel,
  Screen,
  SectionHeader,
} from '@/components/ui';
import { AppText } from '@/components/ui/AppText';
import { SHOP_AVATARS } from '@/domain/catalog/avatars';
import { SHOP_BACKGROUNDS, SHOP_FRAMES } from '@/domain/catalog/cosmetics';
import { DomainError } from '@/domain/errors';
import { ownsShopAvatar } from '@/domain/services/avatarService';
import type { SkinTier } from '@/domain/types';
import {
  purchaseShopAvatar,
  purchaseShopBackground,
  purchaseShopFrame,
} from '@/game/commands/purchaseShopAvatar';
import { formatNumber } from '@/lib/format';
import { usePlayerStore } from '@/stores/playerStore';
import { useShopStore } from '@/stores/shopStore';
import { colors, radius, spacing } from '@/theme';

type ShopCategory = 'avatar' | 'frame' | 'background';

const CATEGORIES: readonly ShopCategory[] = ['avatar', 'frame', 'background'];

interface ShopEntryView {
  id: string;
  tier: SkinTier;
  price: number;
  name: string;
  description: string;
  owned: boolean;
  preview: ReactNode;
  onBuy: () => Promise<unknown>;
}

export function ShopScreen() {
  const { t } = useTranslation();
  const player = usePlayerStore((state) => state.player);
  const character = usePlayerStore((state) => state.character);
  const ownedAvatars = useShopStore((state) => state.ownedAvatars);
  const ownedFrames = useShopStore((state) => state.ownedFrames);
  const ownedBackgrounds = useShopStore((state) => state.ownedBackgrounds);

  const [category, setCategory] = useState<ShopCategory>('avatar');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!player) {
    return (
      <Screen>
        <DestinationHeader
          eyebrow={t('shop.eyebrow')}
          title={t('shop.title')}
          subtitle={t('character.saveNotReady')}
        />
      </Screen>
    );
  }

  async function handleBuy(key: string, displayName: string, action: () => Promise<unknown>) {
    setBusyKey(key);
    setNotice(null);
    setError(null);
    try {
      await action();
      setNotice(t('shop.purchased', { name: displayName }));
    } catch (caught: unknown) {
      const code = caught instanceof DomainError ? caught.message : '';
      if (
        code === 'gold_short' ||
        code === 'already_owned' ||
        code === 'avatar_unknown' ||
        code === 'frame_unknown' ||
        code === 'background_unknown'
      ) {
        setError(t(`shop.errors.${code}`));
      } else {
        setError(t('shop.errors.purchase_failed'));
      }
    } finally {
      setBusyKey(null);
    }
  }

  const sectionMeta =
    category === 'avatar'
      ? {
          title: t('shop.avatarsTitle'),
          caption: t('shop.avatarsCaption'),
          aside: t('shop.avatarsCount', { count: formatNumber(SHOP_AVATARS.length) }),
        }
      : category === 'frame'
        ? {
            title: t('shop.framesTitle'),
            caption: t('shop.framesCaption'),
            aside: t('shop.framesCount', { count: formatNumber(SHOP_FRAMES.length) }),
          }
        : {
            title: t('shop.backgroundsTitle'),
            caption: t('shop.backgroundsCaption'),
            aside: t('shop.backgroundsCount', { count: formatNumber(SHOP_BACKGROUNDS.length) }),
          };

  const entries: ShopEntryView[] =
    category === 'avatar'
      ? SHOP_AVATARS.map((item) => ({
          id: item.id,
          tier: item.tier,
          price: item.price,
          name: t(`avatars.${item.id}`),
          description: t(`shop.avatarDescriptions.${item.id}`),
          owned: ownsShopAvatar(ownedAvatars, item.id),
          preview: (
            <View style={styles.avatarFrame} accessibilityElementsHidden>
              <Ionicons name={AVATAR_ICONS[item.id]} size={26} color={colors.goldBright} />
            </View>
          ),
          onBuy: () => purchaseShopAvatar(item.id),
        }))
      : category === 'frame'
        ? SHOP_FRAMES.map((item) => ({
            id: item.id,
            tier: item.tier,
            price: item.price,
            name: t(`frames.${item.id}.name`),
            description: t(`frames.${item.id}.description`),
            owned: ownedFrames.includes(item.id),
            preview: (
              <ShopCharacterMark
                avatarId={character?.avatarId ?? 'crest'}
                frameId={item.id}
                name={character?.name ?? 'LifeQuest'}
              />
            ),
            onBuy: () => purchaseShopFrame(item.id),
          }))
        : SHOP_BACKGROUNDS.map((item) => ({
            id: item.id,
            tier: item.tier,
            price: item.price,
            name: t(`backgrounds.${item.id}.name`),
            description: t(`backgrounds.${item.id}.description`),
            owned: ownedBackgrounds.includes(item.id),
            preview: <BackgroundSwatch backgroundId={item.id} />,
            onBuy: () => purchaseShopBackground(item.id),
          }));

  return (
    <Screen>
      <DestinationHeader
        eyebrow={t('shop.eyebrow')}
        title={t('shop.title')}
        subtitle={t('shop.subtitle')}
      />

      <Panel style={styles.vault}>
        <AppText variant="label">{t('shop.gold')}</AppText>
        <View
          style={styles.goldRow}
          accessibilityLabel={t('rewards.goldLabel', { amount: player.gold })}
        >
          <CoinMark />
          <AppText variant="display">{formatNumber(player.gold)}</AppText>
        </View>
      </Panel>

      <View style={styles.tabsWrap}>
        <SegmentedTabs
          value={category}
          options={CATEGORIES.map((item) => ({
            value: item,
            label: t(`shop.categories.${item}`),
          }))}
          onChange={(next) => {
            setCategory(next);
            setNotice(null);
            setError(null);
          }}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title={sectionMeta.title} aside={sectionMeta.aside} />
        <AppText variant="caption">{sectionMeta.caption}</AppText>
        <InlineFeedback message={notice} />
        <InlineFeedback message={error} tone="danger" />

        <View style={styles.list}>
          {entries.map((entry) => {
            const short = player.gold < entry.price;
            const key = `${category}:${entry.id}`;
            return (
              <Panel key={key}>
                <View style={styles.cardHeader}>
                  {entry.preview}
                  <View style={styles.cardCopy}>
                    <View style={styles.titleRow}>
                      <AppText variant="heading" style={styles.name}>
                        {entry.name}
                      </AppText>
                      <View style={styles.badges}>
                        <Badge
                          label={t(`shop.tiers.${entry.tier}`)}
                          color={SKIN_TIER_COLOR[entry.tier]}
                        />
                        {entry.owned ? (
                          <Badge label={t('shop.owned')} color={colors.sage} />
                        ) : null}
                      </View>
                    </View>
                    <AppText variant="caption">{entry.description}</AppText>
                  </View>
                </View>

                {entry.owned ? null : (
                  <View style={styles.buy}>
                    {short ? (
                      <AppText variant="caption" color={colors.danger}>
                        {t('shop.errors.gold_short')}
                      </AppText>
                    ) : null}
                    <Button
                      label={t('shop.buy', { price: formatNumber(entry.price) })}
                      disabled={busyKey !== null || short}
                      onPress={() => {
                        handleBuy(key, entry.name, entry.onBuy).catch(() => undefined);
                      }}
                    />
                  </View>
                )}
              </Panel>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  vault: {
    borderColor: colors.lineStrong,
    marginBottom: spacing.md,
  },
  goldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tabsWrap: {
    marginBottom: spacing.md,
  },
  section: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  avatarFrame: {
    width: 56,
    height: 56,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.goldDeep,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  name: {
    flex: 1,
  },
  buy: {
    gap: spacing.sm,
  },
});
