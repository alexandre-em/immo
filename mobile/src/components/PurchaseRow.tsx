import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface PurchaseRowProps {
  title: string;
  description: string;
  priceLabel: string;
  owned: boolean;
  pending?: boolean;
  onPress: () => void;
}

export function PurchaseRow({
  title,
  description,
  priceLabel,
  owned,
  pending,
  onPress,
}: PurchaseRowProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Pressable
        disabled={owned || pending}
        onPress={onPress}
        style={[styles.button, owned && styles.buttonOwned]}
      >
        {pending ? (
          <ActivityIndicator size="small" color={colors.accent} />
        ) : (
          <Text style={[styles.buttonLabel, owned && styles.buttonLabelOwned]}>
            {owned ? 'Achetée ✓' : priceLabel}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    textCol: { flex: 1, gap: 2 },
    title: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
    description: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
      lineHeight: 16,
    },
    button: {
      minWidth: 96,
      paddingVertical: 10,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonOwned: {
      backgroundColor: colors.goodSoft,
    },
    buttonLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12.5,
      color: colors.white,
    },
    buttonLabelOwned: { color: colors.good },
  });
