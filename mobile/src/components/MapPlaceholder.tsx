import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

// TODO(v1.1): swap for a real free-tier map provider (OpenStreetMap/Nominatim tiles).
export function MapPlaceholder() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.box}>
      <View style={styles.pin} />
      <Text style={styles.note}>
        Carte à intégrer (v1.1 · provider OSM gratuit)
      </Text>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    box: {
      height: 150,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: '#E7EBE4',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    pin: {
      position: 'absolute',
      left: '48%',
      top: '42%',
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.accent,
      borderWidth: 2,
      borderColor: colors.white,
    },
    note: {
      fontFamily: fonts.regular,
      fontSize: 10.5,
      color: colors.inkMuted,
      paddingHorizontal: spacing.lg,
      textAlign: 'center',
    },
  });
