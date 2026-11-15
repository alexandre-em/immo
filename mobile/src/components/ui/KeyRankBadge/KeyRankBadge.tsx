import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import { ColorTokens, fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type KeyRankBadgeSize = 'sm' | 'md' | 'lg';

export interface KeyRankBadgeProps {
  rank: number;
  size?: KeyRankBadgeSize;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

export interface RankBadgeColors {
  bg: string;
  text: string;
}

export function getRankBadgeColors(
  rank: number,
  colors: ColorTokens,
): RankBadgeColors {
  const isDark = colors.papier === '#1B2523';

  switch (rank) {
    case 1:
      // Rang 1 : Or (Safran lumineux de la charte)
      return {
        bg: colors.safran,
        text: colors.onSafran,
      };
    case 2:
      // Rang 2 : Argent (Gris argent minéral doux)
      return {
        bg: isDark ? '#4D5E5A' : '#CCD3CC',
        text: colors.ardoise,
      };
    case 3:
      // Rang 3 : Bronze (Cuivré ambré chaleureux)
      return {
        bg: isDark ? '#824E26' : '#D99B6A',
        text: isDark ? colors.onPersienne : colors.ardoise,
      };
    default:
      // Rangs suivants (4+) : Primary (Vert Persienne de la marque)
      return {
        bg: colors.persienne,
        text: colors.onPersienne,
      };
  }
}

export function KeyRankBadge({
  rank,
  size = 'md',
  style,
  textStyle,
  testID,
}: KeyRankBadgeProps) {
  const colors = useThemeColors();
  const rankColors = useMemo(
    () => getRankBadgeColors(rank, colors),
    [rank, colors],
  );

  const bgStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: rankColors.bg }),
    [rankColors.bg],
  );
  const textColor = useMemo<TextStyle>(
    () => ({ color: rankColors.text }),
    [rankColors.text],
  );
  const holeColor = useMemo<ViewStyle>(
    () => ({ backgroundColor: colors.papier }),
    [colors.papier],
  );

  return (
    <View
      style={[styles.badge, styles[size], bgStyle, style]}
      accessibilityRole="text"
      accessibilityLabel={`Rang numéro ${rank}`}
      testID={testID}
    >
      <View style={[styles.hole, styles[`hole_${size}`], holeColor]} />
      <Text style={[styles.text, styles[`text_${size}`], textColor, textStyle]}>
        {rank}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 7,
    alignSelf: 'flex-start',
  },
  sm: {
    paddingVertical: 1,
    paddingRight: 8,
    paddingLeft: 14,
    minHeight: 20,
  },
  md: {
    paddingVertical: 2,
    paddingRight: 10,
    paddingLeft: 18,
    minHeight: 24,
  },
  lg: {
    paddingVertical: 4,
    paddingRight: 12,
    paddingLeft: 22,
    minHeight: 30,
  },
  hole: {
    position: 'absolute',
    borderRadius: 999,
  },
  hole_sm: {
    left: 5,
    width: 4,
    height: 4,
  },
  hole_md: {
    left: 7,
    width: 5,
    height: 5,
  },
  hole_lg: {
    left: 9,
    width: 7,
    height: 7,
  },
  text: {
    fontFamily: fonts.display,
    fontWeight: '700',
    includeFontPadding: false,
  },
  text_sm: {
    fontSize: 12,
    lineHeight: 16,
  },
  text_md: {
    fontSize: 15,
    lineHeight: 20,
  },
  text_lg: {
    fontSize: 18,
    lineHeight: 22,
  },
});
