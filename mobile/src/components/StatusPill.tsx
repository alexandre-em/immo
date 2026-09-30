import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { PropertyStatus } from '../types/property';

// Display labels stay French — the app's audience is French speakers.
const STATUS_LABEL: Record<PropertyStatus, string> = {
  to_visit: 'À visiter',
  visited: 'Visité',
  negotiating: 'En négociation',
  abandoned: 'Abandonné',
};

export function StatusPill({ status }: { status: PropertyStatus }) {
  const colors = useThemeColors();

  const statusColor: Record<PropertyStatus, string> = {
    to_visit: colors.warn,
    visited: colors.good,
    negotiating: colors.accentDeep,
    abandoned: colors.inkMuted,
  };
  const color = statusColor[status];

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]}>{STATUS_LABEL[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: radius.circle },
  label: { fontFamily: fonts.semibold, fontSize: 11.5 },
});
