import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { ColorTokens, fonts, radius, spacing } from '../theme/tokens';
import { useThemeColors } from '../theme/useThemeColors';
import { useAppStore } from '../store/useAppStore';
import { Chip } from '../components/Chip';
import { PropertyCard } from '../components/PropertyCard';
import { NativeAdCard } from '../components/NativeAdCard';
import { PropertyStatus } from '../types/property';
import { RootStackParamList } from '../navigation/types';
import { getManualRankPosition } from '../utils/ranking';

type Filter = 'all' | PropertyStatus;
type SortMode = 'rank' | 'price';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'to_visit', label: 'À visiter' },
  { value: 'visited', label: 'Visité' },
  { value: 'negotiating', label: 'Négociation' },
];

function Separator({ styles }: { styles: ReturnType<typeof makeStyles> }) {
  return <View style={styles.separator} />;
}

export function PropertiesListScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const properties = useAppStore(s => s.properties);
  const budget = useAppStore(s => s.budget);
  const moveRank = useAppStore(s => s.moveRank);
  const adsRemoved = useAppStore(s => s.adsRemoved);

  const [filter, setFilter] = useState<Filter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('rank');

  const filtered = useMemo(() => {
    const list = properties.filter(
      p => filter === 'all' || p.status === filter,
    );
    return [...list].sort((a, b) =>
      sortMode === 'rank' ? a.manualRank - b.manualRank : a.price - b.price,
    );
  }, [properties, filter, sortMode]);

  const handleAdd = () => {
    navigation.navigate('AddProperty');
  };

  const handleRemoveAds = () => {
    navigation.navigate('Tabs', { screen: 'Purchases' });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour</Text>
          <Text style={styles.title}>Vos biens</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <Chip
            key={f.value}
            label={f.label}
            active={filter === f.value}
            onPress={() => setFilter(f.value)}
          />
        ))}
      </View>

      <View style={styles.sortRow}>
        <Text style={styles.sortCount}>{properties.length} biens suivis</Text>
        <Pressable
          onPress={() => setSortMode(m => (m === 'rank' ? 'price' : 'rank'))}
        >
          <Text style={styles.sortToggle}>
            Trié : {sortMode === 'rank' ? 'Mon classement' : 'Prix'}
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            rank={getManualRankPosition(properties, item.id)}
            budget={budget}
            onPress={() =>
              navigation.navigate('PropertyDetail', { propertyId: item.id })
            }
            onRankUp={() => moveRank(item.id, -1)}
            onRankDown={() => moveRank(item.id, 1)}
          />
        )}
        // eslint-disable-next-line react/no-unstable-nested-components -- required render-prop shape from FlatList's API; Separator itself is a stable, module-level component.
        ItemSeparatorComponent={() => <Separator styles={styles} />}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun bien dans cette catégorie.</Text>
        }
        ListFooterComponent={
          !adsRemoved && filtered.length > 1 ? (
            <View style={styles.listAd}>
              <NativeAdCard onPress={handleRemoveAds} />
            </View>
          ) : undefined
        }
      />

      {!adsRemoved && (
        <Pressable
          onPress={handleRemoveAds}
          accessibilityRole="button"
          accessibilityLabel="Publicité — retirer les pubs pour 1,50 €"
          style={styles.adStrip}
        >
          <Text style={styles.adLabel}>Publicité</Text>
          <View style={styles.adDivider} />
          <Text style={styles.adCta}>Retirer les pubs · 1,50 €</Text>
        </Pressable>
      )}

      <Pressable
        accessibilityLabel="Ajouter un bien"
        onPress={handleAdd}
        style={styles.fab}
      >
        <Text style={styles.fabGlyph}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg },
    header: {
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.sm,
      paddingBottom: spacing.xs,
    },
    greeting: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.inkMuted,
      marginBottom: 2,
    },
    title: {
      fontFamily: fonts.displayExtraBold,
      fontSize: 24,
      color: colors.ink,
    },
    filterRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm,
    },
    sortRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.sm,
    },
    sortCount: {
      fontFamily: fonts.regular,
      fontSize: 11.5,
      color: colors.inkMuted,
    },
    sortToggle: {
      fontFamily: fonts.semibold,
      fontSize: 11.5,
      color: colors.accentStrong,
    },
    separator: { height: spacing.sm + 2 },
    list: { paddingHorizontal: spacing.xl, paddingBottom: 140 },
    listAd: { marginTop: spacing.sm + 2 },
    empty: {
      fontFamily: fonts.regular,
      fontSize: 13,
      color: colors.inkMuted,
      textAlign: 'center',
      marginTop: spacing.xxl,
    },
    adStrip: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 38,
      backgroundColor: colors.surface2,
      borderTopWidth: 1,
      borderTopColor: colors.line,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    adLabel: {
      fontFamily: fonts.medium,
      fontSize: 10,
      letterSpacing: 0.5,
      color: colors.inkMuted,
      textTransform: 'uppercase',
    },
    adDivider: { width: 1, height: 12, backgroundColor: colors.line },
    adCta: {
      fontFamily: fonts.semibold,
      fontSize: 11,
      color: colors.accentStrong,
    },
    fab: {
      position: 'absolute',
      right: spacing.xl,
      bottom: 56,
      width: 56,
      height: 56,
      borderRadius: radius.circle,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.ink,
      shadowOpacity: 0.28,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 4,
    },
    fabGlyph: {
      color: colors.white,
      fontSize: 26,
      fontFamily: fonts.medium,
      marginTop: -2,
    },
  });
