import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ColorTokens, fonts, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { computeScore } from '../utils/score';
import { sortByManualRank } from '../utils/ranking';
import { RankedPropertyRow } from '../components/RankedPropertyRow';
import { ComparisonTable } from '../components/ComparisonTable';
import { WeightedScoreBar } from '../components/WeightedScoreBar';
import { AdBanner } from '../components/AdBanner';
import { RootStackParamList } from '../navigation/types';

export function ComparisonScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const properties = useAppStore(s => s.properties);
  const budget = useAppStore(s => s.budget);
  const moveRank = useAppStore(s => s.moveRank);
  const adsRemoved = useAppStore(s => s.adsRemoved);

  const ranked = useMemo(() => sortByManualRank(properties), [properties]);

  const scored = useMemo(
    () =>
      [...properties]
        .map(p => ({ property: p, score: computeScore(p, budget) }))
        .sort((a, b) => b.score - a.score),
    [properties, budget],
  );

  if (properties.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <Text style={styles.empty}>Ajoutez des biens pour les comparer.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Comparateur</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>Mon classement</Text>
            <Text style={styles.sectionHint}>flèches pour réordonner</Text>
          </View>
          <View style={styles.rankList}>
            {ranked.map((p, i) => (
              <RankedPropertyRow
                key={p.id}
                rank={i + 1}
                address={p.address}
                score={computeScore(p, budget)}
                onRankUp={() => moveRank(p.id, -1)}
                onRankDown={() => moveRank(p.id, 1)}
              />
            ))}
          </View>
        </View>

        <View>
          <Text style={styles.sectionLabel}>Comparaison détaillée</Text>
          <ComparisonTable properties={properties} />
        </View>

        <View>
          <Text style={styles.sectionLabel}>Score pondéré</Text>
          <View style={styles.scoreList}>
            {scored.map(({ property, score }) => (
              <WeightedScoreBar
                key={property.id}
                label={property.address}
                score={score}
              />
            ))}
          </View>
        </View>

        {!adsRemoved && (
          <AdBanner
            onPress={() => navigation.navigate('Tabs', { screen: 'Purchases' })}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    empty: {
      padding: spacing.xl,
      fontFamily: fonts.regular,
      color: colors.inkMuted,
      textAlign: 'center',
      marginTop: spacing.xxl,
    },
    header: { padding: spacing.xl, paddingBottom: spacing.sm },
    title: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 19,
      color: colors.ink,
    },
    content: { padding: spacing.xl, paddingTop: spacing.sm, gap: spacing.xxl },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: spacing.sm,
    },
    sectionLabel: {
      fontFamily: fonts.semibold,
      fontSize: 12,
      color: colors.inkMuted,
      marginBottom: spacing.sm,
    },
    sectionHint: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.inkMuted,
    },
    rankList: { gap: spacing.sm },
    scoreList: { gap: spacing.md },
  });
