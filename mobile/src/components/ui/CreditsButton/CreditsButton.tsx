import React, { useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type CreditsButtonSize = 'sm' | 'md';

export interface CreditsButtonProps {
  credits: number;
  onPress?: () => void;
  size?: CreditsButtonSize;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

export function CreditsButton({
  credits,
  onPress,
  size = 'md',
  disabled = false,
  style,
  textStyle,
  testID,
}: CreditsButtonProps) {
  const colors = useThemeColors();
  const label = `${credits} ${credits <= 1 ? 'crédit' : 'crédits'}`;
  const iconSize = size === 'sm' ? 12 : 14;

  const bgStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: colors.safran }),
    [colors.safran],
  );
  const textColor = useMemo<TextStyle>(
    () => ({ color: colors.onSafran }),
    [colors.onSafran],
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label} disponibles`}
      accessibilityHint="Ouvre la gestion des crédits"
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        styles[size],
        bgStyle,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.iconContainer}>
        <Svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke={colors.onSafran}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Étoile centrée sur la grille 24x24 (y: 4 à 20, centre: 12) sans translateY additionnel */}
          <Path d="M12 4l2.4 5.6 6 .5-4.6 4 1.4 5.9L12 16.8 6.8 20l1.4-5.9-4.6-4 6-.5z" />
        </Svg>
      </View>
      <Text style={[styles.text, styles[`text_${size}`], textColor, textStyle]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  sm: {
    minHeight: 30,
    paddingHorizontal: 10,
    gap: 5,
  },
  md: {
    minHeight: 36,
    paddingHorizontal: 14,
    gap: 6,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.4,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  text: {
    fontFamily: fonts.bodyBold,
    fontWeight: '700',
  },
  text_sm: {
    fontSize: 12.5,
  },
  text_md: {
    fontSize: 14,
  },
});
