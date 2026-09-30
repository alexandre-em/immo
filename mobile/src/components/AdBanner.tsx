import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface AdBannerProps {
  onPress: () => void;
}

export function AdBanner({ onPress }: AdBannerProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Publicité — retirer les pubs pour 1,50 €"
      style={styles.strip}
    >
      <Text style={styles.label}>Publicité</Text>
      <View style={styles.divider} />
      <Text style={styles.cta}>Retirer les pubs · 1,50 €</Text>
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    strip: {
      height: 38,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    label: {
      fontFamily: fonts.medium,
      fontSize: 10,
      letterSpacing: 0.5,
      color: colors.inkMuted,
      textTransform: 'uppercase',
    },
    divider: { width: 1, height: 12, backgroundColor: colors.line },
    cta: {
      fontFamily: fonts.semibold,
      fontSize: 11,
      color: colors.accentStrong,
    },
  });
