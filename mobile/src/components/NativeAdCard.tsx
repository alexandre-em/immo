import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface NativeAdCardProps {
  onPress: () => void;
}

export function NativeAdCard({ onPress }: NativeAdCardProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Publicité — retirer les pubs pour 1,50 €"
      style={styles.card}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeLabel}>Publicité</Text>
      </View>
      <Text style={styles.title}>Zéro pub, zéro distraction</Text>
      <Text style={styles.subtitle}>
        Retirez définitivement les publicités de l'application.
      </Text>
      <View style={styles.ctaButton}>
        <Text style={styles.ctaLabel}>Retirer les pubs · 1,50 €</Text>
      </View>
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    card: {
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      gap: spacing.xs,
    },
    badge: {
      alignSelf: 'flex-start',
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 6,
      backgroundColor: colors.surface2,
      marginBottom: 2,
    },
    badgeLabel: {
      fontFamily: fonts.medium,
      fontSize: 9.5,
      letterSpacing: 0.5,
      color: colors.inkMuted,
      textTransform: 'uppercase',
    },
    title: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
    subtitle: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
      marginBottom: spacing.xs,
    },
    ctaButton: {
      alignSelf: 'flex-start',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
    },
    ctaLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.white,
    },
  });
