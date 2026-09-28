import React, {useMemo, useState} from 'react';
import {Alert, FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useNavigation} from '@react-navigation/native';

import {colors, fonts, radius, spacing} from '../theme/tokens';
import {FREE_TIER_LIMIT, useAppStore} from '../store/useAppStore';
import {Chip} from '../components/Chip';
import {PropertyCard} from '../components/PropertyCard';
import {PropertyStatus} from '../types/property';
import {RootStackParamList} from '../navigation/types';

type Filter = 'tous' | PropertyStatus;
type SortMode = 'classement' | 'prix';

const FILTERS: {value: Filter; label: string}[] = [
  {value: 'tous', label: 'Tous'},
  {value: 'a_visiter', label: 'À visiter'},
  {value: 'visite', label: 'Visité'},
  {value: 'negociation', label: 'Négociation'},
];

export function BiensListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const properties = useAppStore(s => s.properties);
  const budget = useAppStore(s => s.budget);
  const isPremium = useAppStore(s => s.isPremium);
  const moveRank = useAppStore(s => s.moveRank);
  const canAddProperty = useAppStore(s => s.canAddProperty);

  const [filter, setFilter] = useState<Filter>('tous');
  const [sortMode, setSortMode] = useState<SortMode>('classement');

  const filtered = useMemo(() => {
    const list = properties.filter(p => filter === 'tous' || p.status === filter);
    return [...list].sort((a, b) =>
      sortMode === 'classement' ? a.manualRank - b.manualRank : a.price - b.price,
    );
  }, [properties, filter, sortMode]);

  const rankOf = (id: string) => {
    const sorted = [...properties].sort((a, b) => a.manualRank - b.manualRank);
    return sorted.findIndex(p => p.id === id) + 1;
  };

  const handleAdd = () => {
    if (!canAddProperty()) {
      Alert.alert(
        'Limite atteinte',
        `Le forfait gratuit est limité à ${FREE_TIER_LIMIT} biens. Passez Premium pour en suivre plus.`,
        [{text: 'OK'}],
      );
      return;
    }
    navigation.navigate('Ajouter');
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
          <Chip key={f.value} label={f.label} active={filter === f.value} onPress={() => setFilter(f.value)} />
        ))}
      </View>

      <View style={styles.sortRow}>
        <Text style={styles.sortCount}>{properties.length} biens suivis</Text>
        <Pressable
          onPress={() => setSortMode(m => (m === 'classement' ? 'prix' : 'classement'))}>
          <Text style={styles.sortToggle}>
            Trié : {sortMode === 'classement' ? 'Mon classement' : 'Prix'}
          </Text>
        </Pressable>
      </View>

      {!isPremium && (
        <View style={styles.freemiumBanner}>
          <View style={{flex: 1}}>
            <Text style={styles.freemiumTitle}>
              {properties.length} / {FREE_TIER_LIMIT} biens · offre gratuite
            </Text>
            <Text style={styles.freemiumSub}>Premium : biens illimités + import de documents</Text>
          </View>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={styles.list}
        renderItem={({item}) => (
          <PropertyCard
            property={item}
            rank={rankOf(item.id)}
            budget={budget}
            onPress={() => navigation.navigate('Fiche', {propertyId: item.id})}
            onRankUp={() => moveRank(item.id, -1)}
            onRankDown={() => moveRank(item.id, 1)}
          />
        )}
        ItemSeparatorComponent={() => <View style={{height: spacing.sm + 2}} />}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucun bien dans cette catégorie.</Text>
        }
      />

      {!isPremium && (
        <View style={styles.adStrip}>
          <Text style={styles.adLabel}>Publicité</Text>
          <View style={styles.adDivider} />
          <Text style={styles.adCta}>Retirer les pubs · 1,50 €</Text>
        </View>
      )}

      <Pressable accessibilityLabel="Ajouter un bien" onPress={handleAdd} style={styles.fab}>
        <Text style={styles.fabGlyph}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: colors.bg},
  header: {paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.xs},
  greeting: {fontFamily: fonts.regular, fontSize: 12, color: colors.inkMuted, marginBottom: 2},
  title: {fontFamily: fonts.displayExtraBold, fontSize: 24, color: colors.ink},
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
  sortCount: {fontFamily: fonts.regular, fontSize: 11.5, color: colors.inkMuted},
  sortToggle: {fontFamily: fonts.semibold, fontSize: 11.5, color: colors.accentStrong},
  freemiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.premiumSoft,
  },
  freemiumTitle: {fontFamily: fonts.semibold, fontSize: 12.5, color: colors.premium},
  freemiumSub: {fontFamily: fonts.regular, fontSize: 11, color: colors.premium, marginTop: 1, opacity: 0.85},
  list: {paddingHorizontal: spacing.xl, paddingBottom: 140},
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
  adLabel: {fontFamily: fonts.medium, fontSize: 10, letterSpacing: 0.5, color: colors.inkMuted, textTransform: 'uppercase'},
  adDivider: {width: 1, height: 12, backgroundColor: colors.line},
  adCta: {fontFamily: fonts.semibold, fontSize: 11, color: colors.accentStrong},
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
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  fabGlyph: {color: colors.white, fontSize: 26, fontFamily: fonts.medium, marginTop: -2},
});
