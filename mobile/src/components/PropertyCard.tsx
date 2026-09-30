import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { Property } from '../types/property';
import { BudgetState } from '../types/budget';
import { StatusPill } from './StatusPill';
import { RankControls } from './RankControls';
import { BudgetBadge } from './BudgetBadge';
import { SyncStatusBadge } from './SyncStatusBadge';
import { formatPrice } from '../utils/format';

interface PropertyCardProps {
  property: Property;
  rank: number;
  budget: BudgetState;
  onPress: () => void;
  onRankUp: () => void;
  onRankDown: () => void;
}

export function PropertyCard({
  property,
  rank,
  budget,
  onPress,
  onRankUp,
  onRankDown,
}: PropertyCardProps) {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const docsReceived = property.documents.filter(
    d => d.status === 'received',
  ).length;
  const priceLabel = formatPrice(property.price, property.transaction);

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <RankControls rank={rank} onUp={onRankUp} onDown={onRankDown} />

      <View style={styles.thumb}>
        <Text style={styles.thumbGlyph}>⌂</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.address} numberOfLines={1}>
          {property.address}
        </Text>
        <Text style={styles.sub}>
          {property.kind === 'apartment' ? 'Appartement' : 'Maison'} ·{' '}
          {property.rooms} pièces · {property.surface} m²
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{priceLabel}</Text>
          <View
            style={[
              styles.transactionPill,
              {
                backgroundColor:
                  property.transaction === 'buy'
                    ? colors.accentSoft
                    : colors.accentDeepSoft,
              },
            ]}
          >
            <Text
              style={[
                styles.transactionLabel,
                {
                  color:
                    property.transaction === 'buy'
                      ? colors.accentStrong
                      : colors.accentDeep,
                },
              ]}
            >
              {property.transaction === 'buy' ? 'Achat' : 'Location'}
            </Text>
          </View>
        </View>

        <BudgetBadge
          price={property.price}
          budget={budget}
          transaction={property.transaction}
        />

        <View style={styles.statusRow}>
          <StatusPill status={property.status} />
          <SyncStatusBadge status={property.syncStatus} />
          <Text style={styles.docs}>
            Docs {docsReceived}/{property.documents.length}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      gap: spacing.md,
      padding: spacing.md + 2,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      alignItems: 'flex-start',
    },
    thumb: {
      width: 72,
      height: 72,
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 2,
    },
    thumbGlyph: { fontSize: 26, color: colors.inkMuted },
    info: { flex: 1, gap: 4 },
    address: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
    sub: { fontFamily: fonts.regular, fontSize: 11.5, color: colors.inkMuted },
    priceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 1,
    },
    price: { fontFamily: fonts.mono, fontSize: 13.5, color: colors.ink },
    transactionPill: {
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 10,
    },
    transactionLabel: { fontFamily: fonts.semibold, fontSize: 10 },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 1,
    },
    docs: {
      fontFamily: fonts.regular,
      fontSize: 10.5,
      color: colors.inkMuted,
      marginLeft: 'auto',
    },
  });
