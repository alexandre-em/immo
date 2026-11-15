import React, { useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { ColorTokens, fonts, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, IconName } from '../Icon';

export type TagVariant = 'positive' | 'negative' | 'neutral' | 'add';

export interface TagProps {
  label: string;
  variant?: TagVariant;
  onPress?: () => void;
  onRemove?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Tag({
  label,
  variant = 'neutral',
  onPress,
  onRemove,
  icon,
  style,
}: TagProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const prefix =
    variant === 'positive' ? '+ ' : variant === 'negative' ? '− ' : '';

  const iconColor = useMemo(
    () =>
      variant === 'positive'
        ? colors.persienne
        : variant === 'negative'
        ? colors.brique
        : colors.muted,
    [variant, colors.persienne, colors.brique, colors.muted],
  );

  return (
    <Pressable
      onPress={onPress}
      style={[styles.tag, styles[variant], style]}
      accessibilityRole="button"
    >
      {icon ? <Icon name={icon} size={14} color={iconColor} /> : null}
      <Text style={[styles.text, styles[`${variant}Text`]]}>
        {prefix}
        {label}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={8}
          accessibilityLabel={`Supprimer ${label}`}
        >
          <Text style={[styles.removeText, styles[`${variant}Text`]]}>×</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 36,
      paddingHorizontal: 14,
      gap: 6,
      borderRadius: radius.pill,
    },
    positive: {
      backgroundColor: colors.goodBg,
    },
    negative: {
      backgroundColor: colors.badBg,
    },
    neutral: {
      backgroundColor: colors.crepi,
    },
    add: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.muted,
      borderStyle: 'dashed',
    },
    text: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      fontWeight: '600',
    },
    positiveText: {
      color: colors.persienne,
    },
    negativeText: {
      color: colors.brique,
    },
    neutralText: {
      color: colors.ardoise,
    },
    addText: {
      color: colors.muted,
      fontWeight: '500',
    },
    removeText: {
      fontSize: 16,
      lineHeight: 16,
      fontWeight: '700',
      marginLeft: 2,
    },
  });
