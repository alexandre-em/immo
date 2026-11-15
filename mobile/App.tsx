import React, { useMemo } from 'react';
import { StatusBar, StyleSheet, View, ViewStyle } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { store } from './src/store';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';

function AppShell() {
  const { isDark, colors } = useTheme();
  const containerDynamicStyle = useMemo<ViewStyle>(
    () => ({ backgroundColor: colors.crepi }),
    [colors.crepi],
  );

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, containerDynamicStyle]} />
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
  container: {
    flex: 1,
  },
});

export default App;
