import React, { memo, useCallback, useMemo, useState } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DoorFilterBar,
  type DoorFilterStage,
} from '../../components/ui/DoorFilterBar';
import type { MainTabScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectCreditsBalance } from '../../store/slices/creditsSlice';
import { selectPropertyStageCounts } from '../../store/slices/propertiesSlice';
import { useThemeColors } from '../../theme/useThemeColors';
import { MainHeader } from './MainHeader';

export type MainScreenProps = Partial<MainTabScreenProps<'properties'>>;

/**
 * Écran principal "Mes biens" (MainV2.dc.html).
 * Implémentation incrémentale couche par couche (MainHeader + DoorFilterBar).
 */
export const MainScreen = memo<MainScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const creditsBalance = useAppSelector(selectCreditsBalance);
  const stageCounts = useAppSelector(selectPropertyStageCounts);
  const [selectedStage, setSelectedStage] = useState<DoorFilterStage | null>(
    null,
  );

  const containerStyle = useMemo<ViewStyle[]>(
    () => [styles.safeArea, { backgroundColor: colors.crepi }],
    [colors.crepi],
  );

  const handleCreditsPress = useCallback(() => {
    navigation?.navigate('profile');
  }, [navigation]);

  return (
    <SafeAreaView
      testID="screen-properties"
      edges={['top']}
      style={containerStyle}
    >
      <MainHeader
        userName="Alexandre"
        credits={creditsBalance}
        onCreditsPress={handleCreditsPress}
      />
      <DoorFilterBar
        testID="main-door-filter"
        counts={stageCounts}
        selectedStage={selectedStage}
        onSelectStage={setSelectedStage}
        style={styles.doorFilterBar}
      />
    </SafeAreaView>
  );
});

MainScreen.displayName = 'MainScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  doorFilterBar: {
    marginTop: 18,
    paddingHorizontal: 12,
  },
});
