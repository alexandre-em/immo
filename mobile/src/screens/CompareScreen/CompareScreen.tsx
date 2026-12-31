import React, {
  memo,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaInsetsContext,
  SafeAreaView,
} from 'react-native-safe-area-context';
import { AdBannerSlot } from '../../components/ui/AdBannerSlot';

import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { FLOATING_TAB_BAR_CLEARANCE } from '../../components/ui/FloatingTabBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { Tag } from '../../components/ui/Tag';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchDvfMarketThunk,
  getDvfCacheKey,
} from '../../store/slices/marketSlice';
import { selectAllProperties } from '../../store/slices/propertiesSlice';
import { doorArc, fonts, fontSize, spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { PROFILE_BUDGET_STORAGE_KEY } from '../ProfileScreen';

const formatPrice = (price?: number): string =>
  typeof price === 'number' ? `${price.toLocaleString('fr-FR')} €` : 'Prix N/A';

const formatPricePerSqm = (price?: number, surface?: number): string =>
  typeof price === 'number' && typeof surface === 'number' && surface > 0
    ? `${Math.round(price / surface).toLocaleString('fr-FR')} €/m²`
    : '—';

const getBudgetLabel = (
  price: number | undefined,
  idealBudget: number | null,
  maxBudget: number | null,
): string | null => {
  if (typeof price !== 'number') {
    return null;
  }
  if (idealBudget !== null && price <= idealBudget) {
    return 'Dans l’idéal';
  }
  if (maxBudget !== null && price <= maxBudget) {
    return 'Sous le max';
  }
  if (maxBudget !== null && price > maxBudget) {
    return 'Hors budget';
  }
  return null;
};

export type CompareScreenProps = Partial<MainTabScreenProps<'compare'>>;

/**
 * Écran "Comparateur" (couche 2 : sélection des 2 biens + repère budget idéal/max).
 */
export const CompareScreen = memo<CompareScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const dispatch = useAppDispatch();
  const properties = useAppSelector(selectAllProperties);
  const marketEntries = useAppSelector(state => state.market.entries);

  const trackedProperties = useMemo(
    () => properties.filter(p => p.status !== 'abandoned'),
    [properties],
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [idealBudget, setIdealBudget] = useState<number | null>(null);
  const [maxBudget, setMaxBudget] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(PROFILE_BUDGET_STORAGE_KEY)
      .then(raw => {
        if (!active || !raw) {
          return;
        }
        const parsed = JSON.parse(raw) as { ideal?: string; max?: string };
        const ideal = Number(parsed.ideal);
        const max = Number(parsed.max);
        if (Number.isFinite(ideal) && ideal > 0) {
          setIdealBudget(ideal);
        }
        if (Number.isFinite(max) && max > 0) {
          setMaxBudget(max);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const activeIds = useMemo(() => {
    const valid = selectedIds.filter(id =>
      trackedProperties.some(p => p.id === id),
    );
    if (valid.length >= 2) {
      return valid.slice(0, 2);
    }
    return trackedProperties.slice(0, 2).map(p => p.id);
  }, [selectedIds, trackedProperties]);

  const comparedPair = useMemo(
    () =>
      activeIds
        .map(id => trackedProperties.find(p => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [activeIds, trackedProperties],
  );

  useEffect(() => {
    for (const property of comparedPair) {
      if (
        typeof property.latitude === 'number' &&
        typeof property.longitude === 'number'
      ) {
        dispatch(
          fetchDvfMarketThunk({
            latitude: property.latitude,
            longitude: property.longitude,
            kind: property.kind,
          }),
        );
      }
    }
  }, [comparedPair, dispatch]);

  const handleToggleProperty = useCallback(
    (propertyId: string) => {
      setSelectedIds(prev => {
        const base =
          prev.length >= 2
            ? prev
            : trackedProperties.slice(0, 2).map(p => p.id);
        if (base.includes(propertyId)) {
          return base;
        }
        return [base[1] ?? base[0], propertyId].filter(Boolean);
      });
    },
    [trackedProperties],
  );

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );
  const cardStyle = useMemo<ViewStyle[]>(
    () => [
      styles.card,
      { backgroundColor: colors.papier, borderColor: colors.trait },
    ],
    [colors.papier, colors.trait],
  );
  const titleStyle = useMemo<TextStyle[]>(
    () => [styles.sectionTitle, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const valueStyle = useMemo<TextStyle[]>(
    () => [styles.metricValue, { color: colors.ardoise }],
    [colors.ardoise],
  );
  const metaStyle = useMemo<TextStyle[]>(
    () => [styles.metaText, { color: colors.muted }],
    [colors.muted],
  );

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  return (
    <SafeAreaView
      testID="screen-compare"
      edges={['top']}
      style={containerStyle}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: FLOATING_TAB_BAR_CLEARANCE + bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          testID="compare-header"
          title="Comparateur"
          subtitle="Comparaison côte à côte"
          rightAction={<Tag label={`${trackedProperties.length} biens`} />}
          style={styles.header}
        />
        <AdBannerSlot />

        {comparedPair.length < 2 ? (
          <View testID="compare-empty-card" style={cardStyle}>
            <Text style={titleStyle}>Ajoutez au moins 2 biens</Text>
            <Text style={metaStyle}>
              Le comparateur confronte le prix au m², la surface, le DPE et les
              données DVF de vos biens suivis.
            </Text>
            <Button
              testID="compare-add-button"
              title="Ajouter un bien"
              variant="accent"
              size="md"
              block
              onPress={handleAddProperty}
              style={styles.actionButton}
            />
          </View>
        ) : (
          <>
            {trackedProperties.length > 2 ? (
              <View testID="compare-selector-row" style={styles.selectorRow}>
                {trackedProperties.map(property => (
                  <Chip
                    key={property.id}
                    label={property.title}
                    selected={activeIds.includes(property.id)}
                    onPress={() => handleToggleProperty(property.id)}
                  />
                ))}
              </View>
            ) : null}

            <View testID="compare-pair-grid" style={styles.pairRow}>
              {comparedPair.map((property, index) => {
                const budgetBadge = getBudgetLabel(
                  property.price,
                  idealBudget,
                  maxBudget,
                );
                const dvfSummary =
                  typeof property.latitude === 'number' &&
                  typeof property.longitude === 'number'
                    ? marketEntries[
                        getDvfCacheKey(
                          property.latitude,
                          property.longitude,
                          property.kind,
                        )
                      ] ?? null
                    : null;
                const propertyPricePerSqm =
                  typeof property.price === 'number' &&
                  typeof property.surface === 'number' &&
                  property.surface > 0
                    ? Math.round(property.price / property.surface)
                    : undefined;
                const dvfDeltaPercent =
                  typeof propertyPricePerSqm === 'number' && dvfSummary
                    ? Math.round(
                        ((propertyPricePerSqm - dvfSummary.medianPricePerSqm) /
                          dvfSummary.medianPricePerSqm) *
                          100,
                      )
                    : undefined;
                return (
                  <View
                    key={property.id}
                    testID={`compare-card-${index}`}
                    style={[cardStyle, styles.pairCard]}
                  >
                    <Text numberOfLines={2} style={titleStyle}>
                      {property.title}
                    </Text>
                    <Text style={valueStyle}>
                      {formatPrice(property.price)}
                    </Text>
                    <Text style={metaStyle}>
                      {formatPricePerSqm(property.price, property.surface)}
                    </Text>
                    {dvfSummary ? (
                      <Text testID={`compare-dvf-${index}`} style={metaStyle}>
                        {`DVF : ${dvfSummary.medianPricePerSqm.toLocaleString(
                          'fr-FR',
                        )} €/m²${
                          typeof dvfDeltaPercent === 'number'
                            ? ` (${
                                dvfDeltaPercent > 0 ? '+' : ''
                              }${dvfDeltaPercent} %)`
                            : ''
                        }`}
                      </Text>
                    ) : null}
                    <Text style={metaStyle}>
                      {[
                        property.surface ? `${property.surface} m²` : null,
                        property.rooms ? `${property.rooms} p.` : null,
                        property.dpe ? `DPE ${property.dpe}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Détails à compléter'}
                    </Text>
                    {budgetBadge ? (
                      <View style={styles.badgeWrap}>
                        <Tag label={budgetBadge} />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
});

CompareScreen.displayName = 'CompareScreen';

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  header: { paddingHorizontal: 0 },
  card: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    ...doorArc.card,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  pairRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  pairCard: {
    flex: 1,
    marginTop: 0,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSize.body,
    fontWeight: '700',
  },
  metricValue: {
    fontFamily: fonts.mono,
    fontSize: fontSize.sectionTitle,
    fontWeight: '700',
    marginTop: 6,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: fontSize.info,
    lineHeight: 18,
    marginTop: 4,
  },
  badgeWrap: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  actionButton: {
    marginTop: spacing.md,
  },
});
