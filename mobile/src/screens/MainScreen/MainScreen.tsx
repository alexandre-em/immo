import React, { memo, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DoorFilterBar,
  type DoorFilterStage,
} from '../../components/ui/DoorFilterBar';
import { FAB } from '../../components/ui/FAB';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectCreditsBalance } from '../../store/slices/creditsSlice';
import {
  selectAllProperties,
  selectMissingDocumentsSummary,
  selectProperty,
  selectPropertyStageCounts,
  selectUpcomingVisitsSummary,
} from '../../store/slices/propertiesSlice';
import { spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import type { Property } from '../../types/property';
import { MainAdBanner } from './MainAdBanner';
import { MainHeader } from './MainHeader';
import { MainMissingDocsAlert } from './MainMissingDocsAlert';
import { MainPropertyList } from './MainPropertyList';
import { MainSortBar, type PropertySortOrder } from './MainSortBar';
import { MainUpcomingVisitsAlert } from './MainUpcomingVisitsAlert';

const SORT_CYCLE: PropertySortOrder[] = [
  'rank',
  'price_asc',
  'price_desc',
  'recent',
];

const sortProperties = (
  items: Property[],
  sortOrder: PropertySortOrder,
): Property[] => {
  if (sortOrder === 'rank') {
    return items;
  }
  const copy = [...items];
  if (sortOrder === 'price_asc') {
    return copy.sort(
      (a, b) =>
        (a.price ?? Number.MAX_SAFE_INTEGER) -
        (b.price ?? Number.MAX_SAFE_INTEGER),
    );
  }
  if (sortOrder === 'price_desc') {
    return copy.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  }
  return copy.sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : 0;
    const bTime = b.createdAt ? Date.parse(b.createdAt) : 0;
    return bTime - aTime;
  });
};

export type MainScreenProps = Partial<MainTabScreenProps<'properties'>>;

/**
 * Écran principal "Mes biens" (MainV2.dc.html).
 * Implémentation incrémentale couche par couche.
 */
export const MainScreen = memo<MainScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const dispatch = useAppDispatch();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const properties = useAppSelector(selectAllProperties);
  const stageCounts = useAppSelector(selectPropertyStageCounts);
  const missingDocsSummary = useAppSelector(selectMissingDocumentsSummary);
  const upcomingVisitsSummary = useAppSelector(selectUpcomingVisitsSummary);
  const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
    null,
  );
  const [sortOrder, setSortOrder] = useState<PropertySortOrder>('rank');
  const [isMissingDocsDismissed, setIsMissingDocsDismissed] = useState(false);
  const [isUpcomingVisitsDismissed, setIsUpcomingVisitsDismissed] =
    useState(false);

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );

  const filteredAndSortedProperties = useMemo(() => {
    const filtered = properties.filter(property => {
      if (property.status === 'abandoned') {
        return false;
      }
      return selectedStage
        ? (property.status as string) === selectedStage
        : true;
    });
    return sortProperties(filtered, sortOrder);
  }, [properties, selectedStage, sortOrder]);

  const navigateToProperty = useCallback(
    (propertyId: string) => {
      dispatch(selectProperty(propertyId));
      navigation?.navigate('PropertyDetail', { propertyId });
    },
    [dispatch, navigation],
  );

  const handleCreditsPress = useCallback(() => {
    navigation?.navigate('profile');
  }, [navigation]);

  const handleCycleSort = useCallback(() => {
    setSortOrder(current => {
      const nextIndex = (SORT_CYCLE.indexOf(current) + 1) % SORT_CYCLE.length;
      return SORT_CYCLE[nextIndex];
    });
  }, []);

  const handleMissingDocsPress = useCallback(() => {
    if (missingDocsSummary.firstPropertyId) {
      navigateToProperty(missingDocsSummary.firstPropertyId);
    }
  }, [missingDocsSummary.firstPropertyId, navigateToProperty]);

  const handleMissingDocsDismiss = useCallback(() => {
    setIsMissingDocsDismissed(true);
  }, []);

  const handleUpcomingVisitsPress = useCallback(() => {
    if (upcomingVisitsSummary.nextPropertyId) {
      navigateToProperty(upcomingVisitsSummary.nextPropertyId);
    }
  }, [navigateToProperty, upcomingVisitsSummary.nextPropertyId]);

  const handleUpcomingVisitsDismiss = useCallback(() => {
    setIsUpcomingVisitsDismissed(true);
  }, []);

  const handleClearFilter = useCallback(() => {
    setSelectedStage(null);
  }, []);

  const handleAddProperty = useCallback(() => {
    navigation?.navigate('AddProperty');
  }, [navigation]);

  return (
    <SafeAreaView
      testID="screen-properties"
      edges={['top']}
      style={containerStyle}
    >
      <View style={styles.content}>
        <MainHeader
          userName="Alexandre"
          credits={creditsBalance}
          onCreditsPress={handleCreditsPress}
          style={styles.header}
        />
        {!isMissingDocsDismissed ? (
          <MainMissingDocsAlert
            propertiesCount={missingDocsSummary.propertiesCount}
            missingDocumentsCount={missingDocsSummary.missingDocumentsCount}
            onPress={handleMissingDocsPress}
            onDismiss={handleMissingDocsDismiss}
            style={styles.noHorizontalPadding}
          />
        ) : null}
        {!isUpcomingVisitsDismissed ? (
          <MainUpcomingVisitsAlert
            count={upcomingVisitsSummary.count}
            nextPropertyTitle={upcomingVisitsSummary.nextPropertyTitle}
            nextVisitAt={upcomingVisitsSummary.nextVisitAt}
            onPress={handleUpcomingVisitsPress}
            onDismiss={handleUpcomingVisitsDismiss}
            style={styles.noHorizontalPadding}
          />
        ) : null}
        <DoorFilterBar
          testID="main-door-filter"
          counts={stageCounts}
          selectedStage={selectedStage}
          onSelectStage={setSelectedStage}
          style={styles.doorFilterBar}
        />
        <MainSortBar
          count={filteredAndSortedProperties.length}
          sortOrder={sortOrder}
          onSortPress={handleCycleSort}
          style={styles.noHorizontalPadding}
        />
        <MainPropertyList
          properties={filteredAndSortedProperties}
          sortOrder={sortOrder}
          isFiltered={selectedStage !== null}
          onSelectProperty={navigateToProperty}
          onClearFilter={handleClearFilter}
          onAddProperty={handleAddProperty}
        />
      </View>
      <MainAdBanner onPress={handleCreditsPress} style={styles.adBanner} />
      <FAB
        testID="main-add-fab"
        onPress={handleAddProperty}
        style={styles.fab}
      />
    </SafeAreaView>
  );
});

MainScreen.displayName = 'MainScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  header: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  noHorizontalPadding: {
    paddingHorizontal: 0,
  },
  doorFilterBar: {
    marginTop: 18,
    paddingHorizontal: 0,
  },
  adBanner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 94,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: 150,
  },
});
