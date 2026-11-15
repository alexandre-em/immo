import React from 'react';
import { Text, Pressable } from 'react-native';
import * as RN from 'react-native';
import renderer, { act } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ThemeProvider,
  THEME_STORAGE_KEY,
  useTheme,
  useThemeColors,
  useResolvedTheme,
} from './useThemeColors';
import { darkColors, lightColors } from './tokens';

const ThemeConsumer: React.FC = () => {
  const {
    themeMode,
    resolvedTheme,
    colors,
    isDark,
    isLoading,
    setThemeMode,
    toggleTheme,
  } = useTheme();
  const hookColors = useThemeColors();
  const hookResolved = useResolvedTheme();

  return (
    <>
      <Text testID="theme-mode">{themeMode}</Text>
      <Text testID="resolved-theme">{resolvedTheme}</Text>
      <Text testID="hook-resolved">{hookResolved}</Text>
      <Text testID="is-dark">{String(isDark)}</Text>
      <Text testID="is-loading">{String(isLoading)}</Text>
      <Text testID="bg-crepi">{colors.crepi}</Text>
      <Text testID="hook-bg-crepi">{hookColors.crepi}</Text>
      <Pressable testID="set-dark" onPress={() => setThemeMode('dark')} />
      <Pressable testID="set-light" onPress={() => setThemeMode('light')} />
      <Pressable testID="toggle-theme" onPress={toggleTheme} />
    </>
  );
};

describe('ThemeProvider', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('light');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not render children while loading theme from AsyncStorage', async () => {
    let resolveGetItem!: (value: string | null) => void;
    jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveGetItem = resolve;
        }),
    );

    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    // Tant que AsyncStorage n'a pas résolu, l'application n'est pas affichée
    expect(tree.toJSON()).toBeNull();

    // Résolution du chargement AsyncStorage
    await act(async () => {
      resolveGetItem('dark');
    });

    expect(tree.toJSON()).not.toBeNull();
    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('dark');
  });

  it('uses device theme and saves it to AsyncStorage when AsyncStorage is empty', async () => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue('dark');

    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    expect(tree.root.findByProps({ testID: 'theme-mode' }).props.children).toBe(
      'dark',
    );
    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('dark');
    expect(tree.root.findByProps({ testID: 'is-dark' }).props.children).toBe(
      'true',
    );
    expect(tree.root.findByProps({ testID: 'bg-crepi' }).props.children).toBe(
      darkColors.crepi,
    );
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      'dark',
    );
  });

  it('hydrates saved theme mode from AsyncStorage without overwriting it', async () => {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, 'dark');
    jest.clearAllMocks();

    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    expect(AsyncStorage.getItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(tree.root.findByProps({ testID: 'theme-mode' }).props.children).toBe(
      'dark',
    );
    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('dark');
    expect(tree.root.findByProps({ testID: 'bg-crepi' }).props.children).toBe(
      darkColors.crepi,
    );
  });

  it('updates theme mode, toggles theme, and persists to AsyncStorage', async () => {
    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    await act(async () => {
      tree.root.findByProps({ testID: 'set-dark' }).props.onPress();
    });

    expect(tree.root.findByProps({ testID: 'theme-mode' }).props.children).toBe(
      'dark',
    );
    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('dark');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      'dark',
    );

    await act(async () => {
      tree.root.findByProps({ testID: 'toggle-theme' }).props.onPress();
    });

    expect(tree.root.findByProps({ testID: 'theme-mode' }).props.children).toBe(
      'light',
    );
    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('light');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      'light',
    );
  });

  it('respects controlled mode prop immediately without loading delay (e.g. Storybook toolbar)', async () => {
    let tree!: renderer.ReactTestRenderer;
    await act(async () => {
      tree = renderer.create(
        <ThemeProvider mode="dark" persist={false}>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('dark');
    expect(tree.root.findByProps({ testID: 'bg-crepi' }).props.children).toBe(
      darkColors.crepi,
    );

    await act(async () => {
      tree.update(
        <ThemeProvider mode="light" persist={false}>
          <ThemeConsumer />
        </ThemeProvider>,
      );
    });

    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('light');
    expect(tree.root.findByProps({ testID: 'bg-crepi' }).props.children).toBe(
      lightColors.crepi,
    );
  });

  it('provides a fallback when useThemeColors is used outside ThemeProvider', () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<ThemeConsumer />);
    });

    expect(
      tree.root.findByProps({ testID: 'resolved-theme' }).props.children,
    ).toBe('light');
    expect(
      tree.root.findByProps({ testID: 'hook-bg-crepi' }).props.children,
    ).toBe(lightColors.crepi);
  });
});
