import React, { useMemo } from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import { fonts } from '../../../theme/tokens';
import { DpeGrade } from '../../../types/property';

export const DPE_COLORS: Record<DpeGrade, { bg: string; text: string }> = {
  A: { bg: '#1F7A4A', text: '#FFFFFF' },
  B: { bg: '#62B36F', text: '#1D2B2A' },
  C: { bg: '#9ACB8B', text: '#1D2B2A' },
  D: { bg: '#E6D36B', text: '#1D2B2A' },
  E: { bg: '#EBA84B', text: '#1D2B2A' },
  F: { bg: '#E07A4A', text: '#1D2B2A' },
  G: { bg: '#C9453A', text: '#FFFFFF' },
};

export const DPE_GRADES: DpeGrade[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

export type DPEBadgeSize = 'sm' | 'md' | 'lg';

export interface DPEBadgeProps {
  grade: DpeGrade;
  size?: DPEBadgeSize;
  isActive?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

export function DPEBadge({
  grade,
  size = 'md',
  isActive = true,
  style,
  textStyle,
  testID,
}: DPEBadgeProps) {
  const colorConfig = DPE_COLORS[grade] ?? DPE_COLORS.D;

  const bgStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: colorConfig.bg }),
    [colorConfig.bg],
  );
  const textColorStyle = useMemo<TextStyle>(
    () => ({ color: colorConfig.text }),
    [colorConfig.text],
  );

  return (
    <View
      style={[
        styles.badge,
        styles[size],
        bgStyle,
        !isActive && styles.inactive,
        style,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Classe énergétique ${grade}`}
      testID={testID}
    >
      <Text
        style={[styles.text, styles[`text_${size}`], textColorStyle, textStyle]}
      >
        {grade}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sm: {
    width: 26,
    height: 26,
    borderRadius: 7,
  },
  md: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  lg: {
    width: 52,
    height: 52,
    borderRadius: 14,
  },
  inactive: {
    opacity: 0.35,
  },
  text: {
    fontFamily: fonts.display,
    fontWeight: '700',
  },
  text_sm: {
    fontSize: 13,
  },
  text_md: {
    fontSize: 18,
  },
  text_lg: {
    fontSize: 24,
  },
});
