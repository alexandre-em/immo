import React from 'react';
import type { Preview } from '@storybook/react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import { ThemeMode } from '../src/theme/resolveTheme';

const STORYBOOK_SAFE_AREA_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Thème',
      description: 'Thème Carnet Immo V2',
      defaultValue: 'light',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Clair (Crépi)' },
          { value: 'dark', title: 'Sombre (Ardoise)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        mobileDefault: {
          name: 'Mobile 390x844 (Carnet Immo)',
          styles: {
            width: '390px',
            height: '844px',
          },
          type: 'mobile',
        },
      },
      defaultViewport: 'mobileDefault',
    },
    backgrounds: {
      default: 'crepi-light',
      values: [
        { name: 'crepi-light', value: '#E8EBE6' },
        { name: 'crepi-dark', value: '#121917' },
        { name: 'white', value: '#FFFFFF' },
        { name: 'dark', value: '#10141A' },
      ],
    },
  },
  decorators: [
    (Story, context) => {
      const selectedBg = context.globals?.backgrounds?.value;
      const toolbarTheme = (context.globals?.theme as ThemeMode) ?? 'light';
      const effectiveMode: ThemeMode =
        selectedBg === '#121917' || selectedBg === '#10141A'
          ? 'dark'
          : toolbarTheme;
      const isFullscreen = context.parameters?.layout === 'fullscreen';

      return (
        <SafeAreaProvider initialMetrics={STORYBOOK_SAFE_AREA_METRICS}>
          <ThemeProvider mode={effectiveMode} persist={false}>
            <View
              style={
                isFullscreen
                  ? styles.fullscreenContainer
                  : styles.storyContainer
              }
            >
              <Story />
            </View>
          </ThemeProvider>
        </SafeAreaProvider>
      );
    },
  ],
};

const styles = StyleSheet.create({
  storyContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    minHeight: '100%',
    padding: 16,
  },
  fullscreenContainer: {
    flex: 1,
    width: '100%',
    minHeight: '100%',
  },
});

export default preview;
