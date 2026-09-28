import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '../theme/tokens';

export function PremiumImportBanner({ isPremium }: { isPremium: boolean }) {
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>
        {isPremium
          ? 'Import de documents activé'
          : "Importez vos documents depuis l'app, plus besoin de mail"}
      </Text>
      {!isPremium && (
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>Premium</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.premiumSoft,
  },
  text: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.premium,
    lineHeight: 17,
  },
  badge: {
    backgroundColor: colors.premium,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  badgeLabel: { color: colors.white, fontFamily: fonts.semibold, fontSize: 10 },
});
