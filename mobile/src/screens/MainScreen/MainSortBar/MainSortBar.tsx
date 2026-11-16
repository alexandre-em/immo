import React, { memo, useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type PropertySortOrder = 'rank' | 'price_asc' | 'price_desc' | 'recent';

export const SORT_ORDER_LABELS: Record<PropertySortOrder, string> = {
  rank: 'Trié : mon classement',
  price_asc: 'Trié : prix croissant',
  price_desc: 'Trié : prix décroissant',
  recent: 'Trié : plus récents',
};

export interface MainSortBarProps {
  /** Nombre de biens affichés */
  count: number;
  /** Ordre de tri actif */
  sortOrder: PropertySortOrder;
  /** Callback au clic sur le bouton de tri */
  onSortPress?: () => void;
  /** Style additionnel sur le conteneur */
  style?: StyleProp<ViewStyle>;
  /** Identifiant de test */
  testID?: string;
}

const formatCountLabel = (count: number): string => {
  if (count === 0) return 'Aucun bien suivi';
  if (count === 1) return '1 bien suivi';
  return `${count} biens suivis`;
};

/**
 * Barre compteur + sélecteur de tri de l'écran principal (MainV2.dc.html).
 */
export const MainSortBar = memo<MainSortBarProps>(
  ({ count, sortOrder, onSortPress, style, testID = 'main-sort-bar' }) => {
    const colors = useThemeColors();

    const countStyle = useMemo<TextStyle[]>(
      () => [styles.countText, { color: colors.muted }],
      [colors.muted],
    );

    const sortTextStyle = useMemo<TextStyle[]>(
      () => [styles.sortText, { color: colors.persienne }],
      [colors.persienne],
    );

    const sortLabel = SORT_ORDER_LABELS[sortOrder];

    return (
      <View testID={testID} style={[styles.container, style]}>
        <Text testID={`${testID}-count`} style={countStyle}>
          {formatCountLabel(count)}
        </Text>

        <Pressable
          testID={`${testID}-sort-button`}
          accessibilityRole="button"
          accessibilityLabel={sortLabel}
          onPress={onSortPress}
          style={({ pressed }) => [
            styles.sortButton,
            pressed && styles.pressed,
          ]}
        >
          <Svg
            width={14}
            height={14}
            viewBox="0 0 16 16"
            fill="none"
            accessibilityElementsHidden
          >
            <Path
              d="M3 5h10M5 8h6M6.5 11h3"
              stroke={colors.persienne}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
          </Svg>
          <Text testID={`${testID}-sort-label`} style={sortTextStyle}>
            {sortLabel}
          </Text>
        </Pressable>
      </View>
    );
  },
);

MainSortBar.displayName = 'MainSortBar';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 12,
    paddingTop: 18,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countText: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  sortText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
