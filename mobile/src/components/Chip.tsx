import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function Chip({ label, active, onPress }: ChipProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
    >
      <Text
        style={[
          styles.label,
          active ? styles.labelActive : styles.labelInactive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    chip: {
      paddingVertical: 7,
      paddingHorizontal: spacing.lg - 2,
      borderRadius: radius.pill,
    },
    chipActive: { backgroundColor: colors.accentSoft },
    chipInactive: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.line,
    },
    label: { fontFamily: fonts.semibold, fontSize: 12.5 },
    labelActive: { color: colors.accentStrong },
    labelInactive: { color: colors.inkMuted, fontFamily: fonts.medium },
  });
