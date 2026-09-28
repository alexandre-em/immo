import React, {useMemo} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {useAppStore} from '../store/useAppStore';
import {computeScore} from '../utils/score';
import {RankControls} from '../components/RankControls';

export function ComparateurScreen() {
  const properties = useAppStore(s => s.properties);
  const budget = useAppStore(s => s.budget);
  const moveRank = useAppStore(s => s.moveRank);

  const ranked = useMemo(
    () => [...properties].sort((a, b) => a.manualRank - b.manualRank),
    [properties],
  );

  const scored = useMemo(
    () =>
      [...properties]
        .map(p => ({property: p, score: computeScore(p, budget)}))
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
          <View style={{gap: spacing.sm}}>
            {ranked.map((p, i) => (
              <View key={p.id} style={styles.rankRow}>
                <RankControls
                  rank={i + 1}
                  onUp={() => moveRank(p.id, -1)}
                  onDown={() => moveRank(p.id, 1)}
                />
                <View style={{flex: 1, minWidth: 0}}>
                  <Text style={styles.rankName} numberOfLines={1}>
                    {p.address}
                  </Text>
                  <Text style={styles.rankScore}>
                    Score IA {computeScore(p, budget)}/100
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View>
          <Text style={styles.sectionLabel}>Comparaison détaillée</Text>
          <View style={styles.table}>
            <View style={styles.tableRow}>
              <View style={styles.tableHeadCell} />
              {properties.map(p => (
                <View key={p.id} style={styles.tableHeadValueCell}>
                  <Text style={styles.tableHeadValue} numberOfLines={1}>
                    {p.address.split(',')[0]}
                  </Text>
                </View>
              ))}
            </View>

            <ComparisonRow
              label="Prix / m²"
              values={properties.map(p => `${Math.round(p.price / p.surface).toLocaleString('fr-FR')} €`)}
              best={bestIndex(properties.map(p => p.price / p.surface), 'min')}
            />
            <ComparisonRow
              label="Charges / mois"
              values={properties.map(p => (p.chargesMonthly != null ? `${p.chargesMonthly} €` : '—'))}
              best={bestIndex(properties.map(p => p.chargesMonthly ?? Infinity), 'min')}
            />
            <ComparisonRow
              label="DPE"
              values={properties.map(p => p.dpe ?? '—')}
              best={bestIndex(properties.map(p => (p.dpe ? p.dpe.charCodeAt(0) : 99)), 'min')}
            />
            <ComparisonRow
              label="Transport"
              values={properties.map(p => {
                const t = p.amenities.find(a => a.type === 'transport');
                return t ? `${t.walkMinutes} min` : '—';
              })}
              best={bestIndex(
                properties.map(p => p.amenities.find(a => a.type === 'transport')?.walkMinutes ?? Infinity),
                'min',
              )}
              last
            />
          </View>
        </View>

        <View>
          <Text style={styles.sectionLabel}>Score pondéré</Text>
          <View style={{gap: spacing.md}}>
            {scored.map(({property, score}) => (
              <View key={property.id}>
                <View style={styles.scoreLabelRow}>
                  <Text style={styles.scoreName} numberOfLines={1}>
                    {property.address}
                  </Text>
                  <Text style={styles.scoreValue}>{score}</Text>
                </View>
                <View style={styles.scoreTrack}>
                  <View style={[styles.scoreFill, {width: `${score}%`}]} />
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function bestIndex(values: number[], mode: 'min' | 'max'): number {
  if (values.length === 0) return -1;
  let bestI = 0;
  for (let i = 1; i < values.length; i++) {
    if (mode === 'min' ? values[i] < values[bestI] : values[i] > values[bestI]) bestI = i;
  }
  return bestI;
}

function ComparisonRow({
  label,
  values,
  best,
  last,
}: {
  label: string;
  values: string[];
  best: number;
  last?: boolean;
}) {
  return (
    <View style={[styles.tableRow, !last && styles.tableRowBorder]}>
      <View style={styles.tableHeadCell}>
        <Text style={styles.tableRowLabel}>{label}</Text>
      </View>
      {values.map((v, i) => (
        <View key={i} style={[styles.tableValueCell, i === best && styles.tableValueCellBest]}>
          <Text style={[styles.tableValue, i === best && styles.tableValueBest]}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  empty: {padding: spacing.xl, fontFamily: fonts.regular, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.xxl},
  header: {padding: spacing.xl, paddingBottom: spacing.sm},
  title: {fontFamily: fonts.displayExtraBold, fontSize: 19, color: colors.ink},
  content: {padding: spacing.xl, paddingTop: spacing.sm, gap: spacing.xxl},
  sectionHeaderRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: spacing.sm},
  sectionLabel: {fontFamily: fonts.semibold, fontSize: 12, color: colors.inkMuted, marginBottom: spacing.sm},
  sectionHint: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted},
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg - 1,
    backgroundColor: colors.surface,
  },
  rankName: {fontFamily: fonts.semibold, fontSize: 13, color: colors.ink},
  rankScore: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted, marginTop: 1},
  table: {borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface},
  tableRow: {flexDirection: 'row'},
  tableRowBorder: {borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line},
  tableHeadCell: {width: 90, padding: 10, justifyContent: 'center'},
  tableRowLabel: {fontFamily: fonts.regular, fontSize: 11, color: colors.inkMuted},
  tableHeadValueCell: {flex: 1, padding: 10, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.line, alignItems: 'center'},
  tableHeadValue: {fontFamily: fonts.semibold, fontSize: 11, color: colors.ink},
  tableValueCell: {flex: 1, padding: 10, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.line, alignItems: 'center'},
  tableValueCellBest: {backgroundColor: colors.goodSoft},
  tableValue: {fontFamily: fonts.mono, fontSize: 12, color: colors.ink},
  tableValueBest: {color: colors.good, fontFamily: fonts.monoSemibold},
  scoreLabelRow: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4},
  scoreName: {flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.ink},
  scoreValue: {fontFamily: fonts.mono, fontSize: 12, color: colors.ink},
  scoreTrack: {height: 7, borderRadius: 4, backgroundColor: colors.surface2, overflow: 'hidden'},
  scoreFill: {height: '100%', backgroundColor: colors.accent},
});
