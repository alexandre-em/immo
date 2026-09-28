import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme/tokens';

export function FreemiumBanner({
  propertyCount,
  limit,
}: {
  propertyCount: number;
  limit: number;
}) {
  return (
    <View style={styles.banner}>
      <View style={styles.textGroup}>
        <Text style={styles.title}>
          {propertyCount} / {limit} biens · offre gratuite
        </Text>
        <Text style={styles.subtitle}>
          Premium : biens illimités + import de documents
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.premiumSoft,
  },
  textGroup: { flex: 1 },
  title: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.premium },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.premium,
    marginTop: 1,
    opacity: 0.85,
  },
});
