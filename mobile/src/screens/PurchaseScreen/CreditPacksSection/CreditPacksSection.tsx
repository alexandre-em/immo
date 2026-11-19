import React, { memo, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Button } from '../../../components/ui/Button';
import { Tag } from '../../../components/ui/Tag';
import { doorArc, fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export interface CreditPack {
  id: 'pack_3' | 'pack_10' | 'pack_25';
  credits: number;
  title: string;
  priceLabel: string;
  unitPriceLabel: string;
  popular?: boolean;
}

export const DEFAULT_CREDIT_PACKS: readonly CreditPack[] = [
  {
    id: 'pack_3',
    credits: 3,
    title: 'Pack Découverte',
    priceLabel: '4,99 €',
    unitPriceLabel: '1,66 € / analyse',
  },
  {
    id: 'pack_10',
    credits: 10,
    title: 'Pack Actif',
    priceLabel: '12,99 €',
    unitPriceLabel: '1,30 € / analyse',
    popular: true,
  },
  {
    id: 'pack_25',
    credits: 25,
    title: 'Pack Chasseur',
    priceLabel: '24,99 €',
    unitPriceLabel: '1,00 € / analyse',
  },
];

export interface CreditPacksSectionProps {
  packs?: readonly CreditPack[];
  purchasingPackId?: string | null;
  onSelectPack?: (pack: CreditPack) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Grille verticale des packs de crédits IA consommables (couche 3 de PurchaseScreen).
 */
export const CreditPacksSection = memo<CreditPacksSectionProps>(
  ({
    packs = DEFAULT_CREDIT_PACKS,
    purchasingPackId = null,
    onSelectPack,
    style,
    testID = 'credit-packs-section',
  }) => {
    const colors = useThemeColors();

    const sectionTitleStyle = useMemo<TextStyle[]>(
      () => [styles.sectionTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const cardBaseStyle = useMemo<ViewStyle[]>(
      () => [
        styles.card,
        { backgroundColor: colors.papier, borderColor: colors.trait },
      ],
      [colors.papier, colors.trait],
    );
    const popularBorderStyle = useMemo<ViewStyle[]>(
      () => [styles.popularCard, { borderColor: colors.safran }],
      [colors.safran],
    );
    const titleStyle = useMemo<TextStyle[]>(
      () => [styles.packTitle, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const metaStyle = useMemo<TextStyle[]>(
      () => [styles.packMeta, { color: colors.muted }],
      [colors.muted],
    );
    const priceStyle = useMemo<TextStyle[]>(
      () => [styles.packPrice, { color: colors.ardoise }],
      [colors.ardoise],
    );

    return (
      <View testID={testID} style={style}>
        <Text style={sectionTitleStyle}>Packs d’analyses IA</Text>
        <View style={styles.list}>
          {packs.map(pack => {
            const isPopular = Boolean(pack.popular);
            const isLoading = purchasingPackId === pack.id;
            return (
              <View
                key={pack.id}
                testID={`${testID}-${pack.id}`}
                style={[cardBaseStyle, isPopular && popularBorderStyle]}
              >
                <View style={styles.topRow}>
                  <View style={styles.titleRow}>
                    <Text style={titleStyle}>
                      {pack.title} · {pack.credits} crédits
                    </Text>
                    {isPopular ? <Tag label="Populaire" /> : null}
                  </View>
                  <Text style={priceStyle}>{pack.priceLabel}</Text>
                </View>
                <Text style={metaStyle}>{pack.unitPriceLabel}</Text>
                <Button
                  testID={`credit-pack-${pack.id}-button`}
                  title={`Acheter ${pack.credits} crédits · ${pack.priceLabel}`}
                  variant={isPopular ? 'accent' : 'secondary'}
                  size="md"
                  block
                  loading={isLoading}
                  onPress={() => onSelectPack?.(pack)}
                  style={styles.button}
                />
              </View>
            );
          })}
        </View>
      </View>
    );
  },
);

CreditPacksSection.displayName = 'CreditPacksSection';

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    padding: spacing.md,
    borderWidth: 1,
    ...doorArc.card,
  },
  popularCard: {
    borderWidth: 1.5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
  },
  packTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  packPrice: {
    fontFamily: fonts.mono,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
  },
  packMeta: {
    fontFamily: fonts.body,
    fontSize: fontSize.label,
    marginTop: 4,
  },
  button: {
    marginTop: spacing.sm,
  },
});
