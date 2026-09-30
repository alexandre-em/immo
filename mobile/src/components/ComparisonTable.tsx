import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { Property } from '../types/property';
import { bestIndex } from '../utils/comparison';

export function ComparisonTable({ properties }: { properties: Property[] }) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.table}>
      <View style={styles.tableRow}>
        <View style={styles.headCell} />
        {properties.map(p => (
          <View key={p.id} style={styles.headValueCell}>
            <Text style={styles.headValue} numberOfLines={1}>
              {p.address.split(',')[0]}
            </Text>
          </View>
        ))}
      </View>

      <ComparisonRow
        styles={styles}
        label="Prix / m²"
        values={properties.map(
          p => `${Math.round(p.price / p.surface).toLocaleString('fr-FR')} €`,
        )}
        best={bestIndex(
          properties.map(p => p.price / p.surface),
          'min',
        )}
      />
      <ComparisonRow
        styles={styles}
        label="Charges / mois"
        values={properties.map(p =>
          p.chargesMonthly != null ? `${p.chargesMonthly} €` : '—',
        )}
        best={bestIndex(
          properties.map(p => p.chargesMonthly ?? Infinity),
          'min',
        )}
      />
      <ComparisonRow
        styles={styles}
        label="DPE"
        values={properties.map(p => p.dpe ?? '—')}
        best={bestIndex(
          properties.map(p => (p.dpe ? p.dpe.charCodeAt(0) : 99)),
          'min',
        )}
      />
      <ComparisonRow
        styles={styles}
        label="Transport"
        values={properties.map(p => {
          const transit = p.amenities.find(a => a.type === 'transit');
          return transit ? `${transit.walkMinutes} min` : '—';
        })}
        best={bestIndex(
          properties.map(
            p =>
              p.amenities.find(a => a.type === 'transit')?.walkMinutes ??
              Infinity,
          ),
          'min',
        )}
        last
      />
    </View>
  );
}

function ComparisonRow({
  label,
  values,
  best,
  last,
  styles,
}: {
  label: string;
  values: string[];
  best: number;
  last?: boolean;
  styles: ReturnType<typeof makeStyles>;
}) {
  return (
    <View style={[styles.tableRow, !last && styles.tableRowBorder]}>
      <View style={styles.headCell}>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      {values.map((value, i) => (
        <View
          key={i}
          style={[styles.valueCell, i === best && styles.valueCellBest]}
        >
          <Text style={[styles.value, i === best && styles.valueBest]}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    table: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    tableRow: { flexDirection: 'row' },
    tableRowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.line,
    },
    headCell: { width: 90, padding: 10, justifyContent: 'center' },
    rowLabel: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.inkMuted,
    },
    headValueCell: {
      flex: 1,
      padding: 10,
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: colors.line,
      alignItems: 'center',
    },
    headValue: { fontFamily: fonts.semibold, fontSize: 11, color: colors.ink },
    valueCell: {
      flex: 1,
      padding: 10,
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: colors.line,
      alignItems: 'center',
    },
    valueCellBest: { backgroundColor: colors.goodSoft },
    value: { fontFamily: fonts.mono, fontSize: 12, color: colors.ink },
    valueBest: { color: colors.good, fontFamily: fonts.monoSemibold },
  });
