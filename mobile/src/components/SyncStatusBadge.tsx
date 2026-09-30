import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { SyncStatus } from '../types/property';

// Deliberately quiet: nothing shows for the common case ('synced'), and even
// the non-synced states are a small dot + short label, not a banner.
const LABEL: Partial<Record<SyncStatus, string>> = {
  pending: 'Non synchronisé',
  error: 'Erreur sync',
};

export function SyncStatusBadge({ status }: { status: SyncStatus }) {
  const colors = useThemeColors();
  const label = LABEL[status];
  if (!label) return null;

  const colorByStatus: Partial<Record<SyncStatus, string>> = {
    pending: colors.warn,
    error: colors.critical,
  };
  const color = colorByStatus[status];

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: radius.circle },
  label: { fontFamily: fonts.medium, fontSize: 10.5 },
});
