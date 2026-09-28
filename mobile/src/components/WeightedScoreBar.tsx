import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme/tokens';

interface WeightedScoreBarProps {
  label: string;
  score: number;
}

export function WeightedScoreBar({ label, score }: WeightedScoreBarProps) {
  return (
    <View>
      <View style={styles.labelRow}>
        <Text style={styles.name} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.value}>{score}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${score}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.ink },
  value: { fontFamily: fonts.mono, fontSize: 12, color: colors.ink },
  track: {
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.surface2,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.accent },
});
