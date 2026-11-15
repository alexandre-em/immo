import React, { useMemo } from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { ColorTokens, doorArc, fonts } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, IconName } from '../Icon';

export type BannerVariant = 'warn' | 'info' | 'success' | 'error';

export interface BannerProps {
  title: string;
  body?: string;
  variant?: BannerVariant;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Banner({
  title,
  body,
  variant = 'info',
  actionLabel,
  onAction,
  onClose,
  icon,
  style,
}: BannerProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors, variant), [colors, variant]);

  const defaultIcon: IconName =
    icon ??
    (variant === 'warn'
      ? 'pending'
      : variant === 'error'
      ? 'close'
      : variant === 'success'
      ? 'check'
      : 'info');

  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconCircle}>
        <Icon name={defaultIcon} size={18} color={styles.iconColor.color} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {body ? <Text style={styles.body}>{body}</Text> : null}
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} style={styles.actionButton}>
            <Text style={styles.actionLabel}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      {onClose ? (
        <Pressable
          onPress={onClose}
          hitSlop={8}
          style={styles.closeButton}
          accessibilityLabel="Fermer"
        >
          <Text style={styles.closeText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (colors: ColorTokens, variant: BannerVariant) => {
  const variantConfig = {
    warn: {
      bg: colors.warnBg,
      text: colors.warnInk,
      iconBg: colors.safran,
      iconColor: colors.onSafran,
      actionColor: colors.warnInk,
    },
    info: {
      bg: colors.infoBg,
      text: colors.ardoise,
      iconBg: colors.bleu,
      iconColor: colors.onBleu,
      actionColor: colors.bleu,
    },
    success: {
      bg: colors.goodBg,
      text: colors.ardoise,
      iconBg: colors.persienne,
      iconColor: colors.onPersienne,
      actionColor: colors.persienne,
    },
    error: {
      bg: colors.badBg,
      text: colors.ardoise,
      iconBg: colors.brique,
      iconColor: colors.onDanger,
      actionColor: colors.brique,
    },
  }[variant];

  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      padding: 16,
      backgroundColor: variantConfig.bg,
      ...doorArc.banner,
    },
    iconCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: variantConfig.iconBg,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      marginTop: 2,
    },
    iconColor: {
      color: variantConfig.iconColor,
    },
    content: {
      flex: 1,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 15,
      fontWeight: '700',
      color: variantConfig.text,
      lineHeight: 20,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: variantConfig.text,
      marginTop: 4,
      opacity: 0.9,
    },
    actionButton: {
      marginTop: 8,
      alignSelf: 'flex-start',
    },
    actionLabel: {
      fontFamily: fonts.bodySemi,
      fontSize: 13,
      fontWeight: '700',
      color: variantConfig.actionColor,
      textDecorationLine: 'underline',
    },
    closeButton: {
      padding: 4,
      marginTop: -2,
    },
    closeText: {
      fontSize: 18,
      lineHeight: 18,
      color: variantConfig.text,
      opacity: 0.6,
      fontWeight: '600',
    },
  });
};
