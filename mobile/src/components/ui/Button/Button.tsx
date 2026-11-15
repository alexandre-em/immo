import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { doorArc, fonts, fontSize, spacing } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'destructive'
  | 'text';
export type ButtonSize = 'lg' | 'md' | 'sm';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  block?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

export function Button({
  title,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  block = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  children,
  ...pressableProps
}: ButtonProps) {
  const colors = useThemeColors();
  const isTextVariant = variant === 'text';

  const buttonColors = useMemo(
    () =>
      ({
        primary: {
          bg: colors.persienne,
          text: colors.onPersienne,
          border: 'transparent',
        },
        secondary: {
          bg: 'transparent',
          text: colors.ardoise,
          border: colors.ardoise,
        },
        accent: {
          bg: colors.safran,
          text: colors.onSafran,
          border: 'transparent',
        },
        destructive: {
          bg: colors.brique,
          text: colors.onDanger,
          border: 'transparent',
        },
        text: {
          bg: 'transparent',
          text: colors.persienne,
          border: 'transparent',
        },
      }[variant]),
    [colors, variant],
  );

  const variantContainerStyle = useMemo<ViewStyle | undefined>(
    () =>
      isTextVariant
        ? undefined
        : {
            backgroundColor: buttonColors.bg,
            borderColor: buttonColors.border,
            borderWidth: variant === 'secondary' ? 1.5 : 0,
          },
    [isTextVariant, buttonColors.bg, buttonColors.border, variant],
  );

  const textColorStyle = useMemo<TextStyle>(
    () => ({ color: buttonColors.text }),
    [buttonColors.text],
  );

  const a11yState = useMemo(
    () => ({ disabled: disabled || loading, busy: loading }),
    [disabled, loading],
  );

  const sizeStyles = {
    lg: styles.sizeLg,
    md: styles.sizeMd,
    sm: styles.sizeSm,
  }[size];

  const textSizeStyles = {
    lg: styles.textLg,
    md: styles.textMd,
    sm: styles.textSm,
  }[size];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={a11yState}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        !isTextVariant && sizeStyles,
        variantContainerStyle,
        isTextVariant && styles.textVariantBase,
        block && styles.block,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...pressableProps}
    >
      {loading ? (
        <View style={styles.contentRow}>
          <ActivityIndicator size="small" color={buttonColors.text} />
          <Text
            style={[
              styles.textBase,
              textSizeStyles,
              textColorStyle,
              isTextVariant && styles.textUnderline,
              textStyle,
            ]}
          >
            {title || children}
          </Text>
        </View>
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconContainer}>{icon}</View>
          )}
          {(title || children) && (
            <Text
              style={[
                styles.textBase,
                textSizeStyles,
                textColorStyle,
                isTextVariant && styles.textUnderline,
                textStyle,
              ]}
            >
              {title || children}
            </Text>
          )}
          {icon && iconPosition === 'right' && (
            <View style={styles.iconContainer}>{icon}</View>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  textVariantBase: {
    minHeight: spacing.touchMin,
    paddingHorizontal: spacing.sm,
    backgroundColor: 'transparent',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: {
    width: '100%',
  },
  // "Arc de porte" asymétrique issu des tokens
  sizeLg: {
    minHeight: 52,
    paddingHorizontal: 24,
    ...doorArc.button.lg,
  },
  sizeMd: {
    minHeight: 46,
    paddingHorizontal: 20,
    ...doorArc.button.md,
  },
  sizeSm: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    ...doorArc.button.sm,
  },
  // Typographie issue des tokens
  textBase: {
    fontFamily: fonts.displaySemi,
    fontWeight: '600',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  textLg: {
    fontSize: fontSize.btnLg,
  },
  textMd: {
    fontSize: fontSize.btnMd,
  },
  textSm: {
    fontSize: fontSize.btnSm,
  },
  textUnderline: {
    textDecorationLine: 'underline',
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.4,
  },
});
