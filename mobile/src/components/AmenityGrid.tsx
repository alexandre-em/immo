import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { Amenity, AmenityType } from '../types/property';

// Display labels stay French — the app's audience is French speakers.
const AMENITY_LABEL: Record<AmenityType, string> = {
  shop: 'Commerces',
  school: 'École',
  townhall: 'Mairie',
  gym: 'Salle de sport',
  transit: 'Transport',
};

export function AmenityGrid({ amenities }: { amenities: Amenity[] }) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  if (amenities.length === 0) {
    return (
      <Text style={styles.empty}>
        Aucune commodité renseignée pour ce bien.
      </Text>
    );
  }

  return (
    <View style={styles.grid}>
      {amenities.map(a => (
        <View key={`${a.type}-${a.label}`} style={styles.card}>
          <Text style={styles.label}>{AMENITY_LABEL[a.type] ?? a.label}</Text>
          <Text style={styles.sub}>{a.walkMinutes} min à pied</Text>
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    empty: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted },
    card: {
      width: '48%',
      padding: 11,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg - 1,
      backgroundColor: colors.surface,
    },
    label: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.ink },
    sub: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.inkMuted,
      marginTop: 1,
    },
  });
