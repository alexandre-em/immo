import React, { memo, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdBannerSlot } from '../../components/ui/AdBannerSlot';

import {
  DoorFilterBar,
  type DoorFilterStage,
} from '../../components/ui/DoorFilterBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  selectAllProperties,
  selectProperty,
  selectPropertyStageCounts,
} from '../../store/slices/propertiesSlice';
import { spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';
import { MainPropertyList } from '../MainScreen/MainPropertyList';

export type AllPropertiesScreenProps = Partial<
  RootStackScreenProps<'AllProperties'>
>;

/**
 * Écran "Tous mes biens" (couche 2 : en-tête + DoorFilterBar interactif + liste filtrée).
 */
export const AllPropertiesScreen = memo<AllPropertiesScreenProps>(
  ({ navigation }) => {
    const colors = useThemeColors();
    const dispatch = useAppDispatch();
    const properties = useAppSelector(selectAllProperties);
    const stageCounts = useAppSelector(selectPropertyStageCounts);
    const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
      null,
    );

    const containerStyle = useMemo<ViewStyle[]>(
      () => [styles.safeArea, { backgroundColor: colors.crepi }],
      [colors.crepi],
    );

    const filteredProperties = useMemo(
      () =>
        properties.filter(property => {
          if (property.status === 'abandoned') {
            return false;
          }
          return selectedStage
            ? (property.status as string) === selectedStage
            : true;
        }),
      [properties, selectedStage],
    );

    const trackedCount = filteredProperties.length;
    const subtitle =
      trackedCount === 0
        ? 'Aucun bien suivi'
        : trackedCount === 1
        ? '1 bien suivi'
        : `${trackedCount} biens suivis`;

    const handleBack = useCallback(() => {
      navigation?.goBack();
    }, [navigation]);

    const handleSelectProperty = useCallback(
      (propertyId: string) => {
        dispatch(selectProperty(propertyId));
        navigation?.navigate('PropertyDetail', { propertyId });
      },
      [dispatch, navigation],
    );

    const handleClearFilter = useCallback(() => {
      setSelectedStage(null);
    }, []);

    const handleAddProperty = useCallback(() => {
      navigation?.navigate('AddProperty');
    }, [navigation]);

    return (
      <SafeAreaView
        testID="screen-all-properties"
        edges={['top']}
        style={containerStyle}
      >
        <View style={styles.content}>
          <ScreenHeader
            testID="all-properties-header"
            title="Tous mes biens"
            subtitle={subtitle}
            onBack={handleBack}
            style={styles.header}
          />
          <AdBannerSlot />
          <DoorFilterBar
            testID="all-properties-door-filter"
            counts={stageCounts}
            selectedStage={selectedStage}
            onSelectStage={setSelectedStage}
            style={styles.doorFilterBar}
          />
          <MainPropertyList
            testID="all-properties-list"
            properties={filteredProperties}
            isFiltered={selectedStage !== null}
            onSelectProperty={handleSelectProperty}
            onClearFilter={handleClearFilter}
            onAddProperty={handleAddProperty}
            style={styles.list}
          />
        </View>
      </SafeAreaView>
    );
  },
);

AllPropertiesScreen.displayName = 'AllPropertiesScreen';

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
  },
  doorFilterBar: {
    marginTop: 12,
    paddingHorizontal: 0,
  },
  list: {
    paddingBottom: spacing.xxl,
  },
});
