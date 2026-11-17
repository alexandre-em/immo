import React, { memo, useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DoorFilterBar,
  type DoorFilterStage,
} from '../../components/ui/DoorFilterBar';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import {
  selectAllProperties,
  selectPropertyStageCounts,
} from '../../store/slices/propertiesSlice';
import { spacing } from '../../theme/tokens';
import { useThemeColors } from '../../theme/useThemeColors';

export type AllPropertiesScreenProps = Partial<
  RootStackScreenProps<'AllProperties'>
>;

/**
 * Écran "Tous mes biens" (couche 1 : en-tête + DoorFilterBar interactif).
 */
export const AllPropertiesScreen = memo<AllPropertiesScreenProps>(
  ({ navigation }) => {
    const colors = useThemeColors();
    const properties = useAppSelector(selectAllProperties);
    const stageCounts = useAppSelector(selectPropertyStageCounts);
    const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
      null,
    );

    const containerStyle = useMemo<ViewStyle[]>(
      () => [styles.safeArea, { backgroundColor: colors.crepi }],
      [colors.crepi],
    );

    const trackedCount = useMemo(
      () =>
        properties.filter(property => {
          if (property.status === 'abandoned') {
            return false;
          }
          return selectedStage
            ? (property.status as string) === selectedStage
            : true;
        }).length,
      [properties, selectedStage],
    );

    const subtitle =
      trackedCount === 0
        ? 'Aucun bien suivi'
        : trackedCount === 1
        ? '1 bien suivi'
        : `${trackedCount} biens suivis`;

    const handleBack = useCallback(() => {
      navigation?.goBack();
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
          <DoorFilterBar
            testID="all-properties-door-filter"
            counts={stageCounts}
            selectedStage={selectedStage}
            onSelectStage={setSelectedStage}
            style={styles.doorFilterBar}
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
});
