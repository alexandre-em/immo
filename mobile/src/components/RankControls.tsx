import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';

interface RankControlsProps {
  rank: number;
  onUp: () => void;
  onDown: () => void;
}

export function RankControls({ rank, onUp, onDown }: RankControlsProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      <View style={styles.badge}>
        <Text style={styles.badgeLabel}>{rank}</Text>
      </View>
      <View style={styles.arrows}>
        <Pressable
          accessibilityLabel="Monter"
          onPress={onUp}
          style={styles.arrowButton}
          hitSlop={6}
        >
          <Text style={styles.arrowGlyph}>▲</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Descendre"
          onPress={onDown}
          style={styles.arrowButton}
          hitSlop={6}
        >
          <Text style={styles.arrowGlyph}>▼</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: {
      width: 22,
      height: 22,
      borderRadius: radius.circle,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeLabel: { color: colors.white, fontFamily: fonts.mono, fontSize: 11 },
    arrows: { gap: 3 },
    arrowButton: {
      width: 22,
      height: 18,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    arrowGlyph: { fontSize: 8, color: colors.ink },
  });
