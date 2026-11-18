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

export interface RemoveAdsCardProps {
  isAdFree?: boolean;
  loading?: boolean;
  onPurchase?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const RemoveAdsCard = memo<RemoveAdsCardProps>(
  ({
    isAdFree = false,
    loading = false,
    onPurchase,
    style,
    testID = 'remove-ads-card',
  }) => {
    const colors = useThemeColors();
    const cardStyle = useMemo<ViewStyle[]>(
      () => [
        styles.card,
        { backgroundColor: colors.papier, borderColor: colors.trait },
      ],
      [colors.papier, colors.trait],
    );
    const titleStyle = useMemo<TextStyle[]>(
      () => [styles.title, { color: colors.ardoise }],
      [colors.ardoise],
    );
    const descriptionStyle = useMemo<TextStyle[]>(
      () => [styles.description, { color: colors.muted }],
      [colors.muted],
    );
    return (
      <View testID={testID} style={[cardStyle, style]}>
        <View style={styles.headerRow}>
          <Text style={titleStyle}>Supprimer les publicités</Text>
          <Tag label="4,99 € TTC" />
        </View>
        <Text style={descriptionStyle}>
          Achat unique à vie pour une interface 100 % sans pub + 1 analyse IA
          offerte.
        </Text>
        <Button
          testID={`${testID}-button`}
          title={
            isAdFree ? 'Publicités supprimées' : 'Retirer les pubs · 4,99 €'
          }
          variant="accent"
          block
          loading={loading}
          disabled={isAdFree}
          onPress={onPurchase}
          style={styles.button}
        />
      </View>
    );
  },
);
RemoveAdsCard.displayName = 'RemoveAdsCard';
const styles = StyleSheet.create({
  card: { padding: spacing.md, borderWidth: 1, ...doorArc.card },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    flexShrink: 1,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSize.body,
    lineHeight: 20,
    marginTop: 8,
  },
  button: { marginTop: spacing.md },
});
