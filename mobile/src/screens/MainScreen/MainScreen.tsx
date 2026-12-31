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
import {
  selectCreditsBalance,
  selectIsAdFree,
} from '../../store/slices/creditsSlice';
import {
  selectAllProperties,
  selectMissingDocumentsSummary,
  selectProperty,
  selectPropertyStageCounts,
  selectUpcomingVisitsSummary,
} from '../../store/slices/propertiesSlice';
import { spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { MainAdBanner } from './MainAdBanner';
import { MainHeader } from './MainHeader';
import { MainMissingDocsAlert } from './MainMissingDocsAlert';
import { MainPropertyList } from './MainPropertyList';
import { MainUpcomingVisitsAlert } from './MainUpcomingVisitsAlert';

const TOP_PROPERTIES_LIMIT = 3;

export type MainScreenProps = Partial<MainTabScreenProps<'properties'>>;

/**
 * Écran principal "Mes biens" (alertes + synthèse par étape + top 3 + bouton Voir plus).
 */
export const MainScreen = memo<MainScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const dispatch = useAppDispatch();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const isAdFree = useAppSelector(selectIsAdFree);
  const properties = useAppSelector(selectAllProperties);
  const stageCounts = useAppSelector(selectPropertyStageCounts);
  const missingDocsSummary = useAppSelector(selectMissingDocumentsSummary);
  const upcomingVisitsSummary = useAppSelector(selectUpcomingVisitsSummary);
  const [isMissingDocsDismissed, setIsMissingDocsDismissed] = useState(false);
  const [isUpcomingVisitsDismissed, setIsUpcomingVisitsDismissed] =
    useState(false);
  const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
    null,
  );

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );

  const trackedProperties = useMemo(
    () => properties.filter(property => property.status !== 'abandoned'),
    [properties],
  );

  const filteredProperties = useMemo(
    () =>
      selectedStage
        ? trackedProperties.filter(
            property => (property.status as string) === selectedStage,
          )
        : trackedProperties,
    [selectedStage, trackedProperties],
  );

  const visibleProperties = useMemo(
    () => filteredProperties.slice(0, TOP_PROPERTIES_LIMIT),
    [filteredProperties],
  );

  const hasMoreProperties = filteredProperties.length > TOP_PROPERTIES_LIMIT;

  const navigateToProperty = useCallback(
    (propertyId: string) => {
      dispatch(selectProperty(propertyId));
      navigation?.navigate('PropertyDetail', { propertyId });
    },
    [dispatch, navigation],
  );

  const handlePurchasePress = useCallback(() => {
    navigation?.navigate('Purchase');
  }, [navigation]);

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

  const handleSeeMorePress = useCallback(() => {
    navigation?.navigate('AllProperties');
  }, [navigation]);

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
        <MainPropertyList
          properties={visibleProperties}
          isFiltered={Boolean(selectedStage)}
          hasMore={hasMoreProperties}
          onSeeMorePress={handleSeeMorePress}
          onSelectProperty={navigateToProperty}
          onClearFilter={() => setSelectedStage(null)}
          onAddProperty={handleAddProperty}
          listHeader={
            <View style={styles.listHeader}>
              <MainHeader
                userName="Alexandre"
                credits={creditsBalance}
                onCreditsPress={handlePurchasePress}
                style={styles.header}
              />
              {!isMissingDocsDismissed ? (
                <MainMissingDocsAlert
                  propertiesCount={missingDocsSummary.propertiesCount}
                  missingDocumentsCount={
                    missingDocsSummary.missingDocumentsCount
                  }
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
              {!isAdFree ? (
                <MainAdBanner
                  onPress={handlePurchasePress}
                  style={styles.adBanner}
                />
              ) : null}
              <DoorFilterBar
                testID="main-door-filter"
                counts={stageCounts}
                selectedStage={selectedStage}
                onSelectStage={setSelectedStage}
                style={styles.doorFilterBar}
              />
            </View>
          }
        />
      </View>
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
  listHeader: {
    paddingBottom: 12,
  },
  doorFilterBar: {
    marginTop: 14,
    paddingHorizontal: 0,
  },
  adBanner: {
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: 96,
  },
});
