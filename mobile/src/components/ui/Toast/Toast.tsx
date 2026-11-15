import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { ColorTokens, fonts, radius } from '../../../theme/tokens';
import { useThemeColors } from '../../../theme/useThemeColors';
import { Icon, IconName } from '../Icon';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  visible?: boolean;
  durationMs?: number;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Toast({
  message,
  variant = 'success',
  actionLabel,
  onAction,
  onDismiss,
  visible = true,
  durationMs = 4000,
  icon,
  style,
}: ToastProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors, variant), [colors, variant]);
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      if (durationMs > 0 && onDismiss) {
        const timer = setTimeout(() => {
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onDismiss());
        }, durationMs);
        return () => clearTimeout(timer);
      }
    } else {
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, durationMs, onDismiss, opacityAnim]);

  if (!visible) return null;

  const defaultIcon: IconName =
    icon ??
    (variant === 'success' ? 'check' : variant === 'error' ? 'close' : 'info');

  return (
    <Animated.View style={[styles.container, { opacity: opacityAnim }, style]}>
      <View style={styles.indicator}>
        <Icon name={defaultIcon} size={15} color={styles.indicatorIcon.color} />
      </View>
      <Text style={styles.message} numberOfLines={2}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={styles.actionButton}>
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const makeStyles = (colors: ColorTokens, variant: ToastVariant) => {
  const indicatorBg =
    variant === 'success'
      ? colors.toastOk
      : variant === 'error'
      ? colors.toastErr
      : colors.bleu;

  const indicatorColor =
    variant === 'success' ? colors.toastOkInk : colors.white;

  return StyleSheet.create({
    container: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 14,
      paddingRight: 8,
      gap: 12,
      backgroundColor: colors.toastBg,
      borderWidth: 1,
      borderColor: colors.toastLine,
      borderRadius: radius.list,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 14,
      elevation: 8,
    },
    indicator: {
      width: 26,
      height: 26,
      borderRadius: 8,
      backgroundColor: indicatorBg,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    indicatorIcon: {
      color: indicatorColor,
    },
    message: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 13.5,
      color: colors.toastInk,
      lineHeight: 18,
    },
    actionButton: {
      minHeight: 40,
      paddingHorizontal: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionLabel: {
      fontFamily: fonts.bodySemi,
      fontSize: 13,
      fontWeight: '700',
      color: colors.toastAct,
    },
  });
};
