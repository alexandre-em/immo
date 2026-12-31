import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import mobileAds from 'react-native-google-mobile-ads';
import { Provider } from 'react-redux';

import { RootNavigator } from './src/navigation';
import { ensureAnonymousSession } from './src/services/authService';
import { store } from './src/store';
import { useAppDispatch } from './src/store/hooks';
import {
  fetchAdRewardStatusThunk,
  fetchCreditsBalanceThunk,
  fetchEntitlementsThunk,
} from './src/store/slices/creditsSlice';
import { fetchPropertiesThunk } from './src/store/slices/propertiesSlice';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

export function AppShell() {
  const { isDark } = useTheme();
  const dispatch = useAppDispatch();

  useEffect(() => {
    mobileAds()
      .initialize()
      .catch(() => {});
    let active = true;
    ensureAnonymousSession().finally(() => {
      if (!active) {
        return;
      }
      dispatch(fetchEntitlementsThunk());
      dispatch(fetchCreditsBalanceThunk());
      dispatch(fetchAdRewardStatusThunk());
      dispatch(fetchPropertiesThunk());
    });
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </>
  );
}

function App() {
  return (
    <Provider store={store}>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AppShell />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
