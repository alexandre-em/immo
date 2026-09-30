import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { RankControls } from './RankControls';

interface RankedPropertyRowProps {
  rank: number;
  address: string;
  score: number;
  onRankUp: () => void;
  onRankDown: () => void;
}

export function RankedPropertyRow({
  rank,
  address,
  score,
  onRankUp,
  onRankDown,
}: RankedPropertyRowProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      <RankControls rank={rank} onUp={onRankUp} onDown={onRankDown} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {address}
        </Text>
        <Text style={styles.score}>Score IA {score}/100</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 11,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg - 1,
      backgroundColor: colors.surface,
    },
    info: { flex: 1, minWidth: 0 },
    name: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink },
    score: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.inkMuted,
      marginTop: 1,
    },
  });
