import React, { memo, useCallback, useMemo } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MainTabScreenProps } from '../../navigation/types';
import { useAppSelector } from '../../store/hooks';
import { selectCreditsBalance } from '../../store/slices/creditsSlice';
import { useThemeColors } from '../../theme/useThemeColors';
import { MainHeader } from './MainHeader';

export type MainScreenProps = Partial<MainTabScreenProps<'properties'>>;

/**
 * Écran principal "Mes biens" (MainV2.dc.html).
 * Implémentation incrémentale couche par couche.
 */
export const MainScreen = memo<MainScreenProps>(({ navigation }) => {
  const colors = useThemeColors();
  const creditsBalance = useAppSelector(selectCreditsBalance);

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
    </SafeAreaView>
  );
});

MainScreen.displayName = 'MainScreen';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});
