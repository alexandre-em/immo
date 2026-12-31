import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { createAppStore } from '../store';
import { ThemeProvider } from '../theme/ThemeProvider';
import { RootNavigator } from './RootNavigator';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

function renderWithProviders() {
  const testStore = createAppStore();
  return render(
    <Provider store={testStore}>
      <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>,
  );
}

describe('RootNavigator', () => {
  it('renders the initial properties tab with FloatingTabBar', async () => {
    const { findByTestId, getByTestId } = renderWithProviders();

    expect(await findByTestId('screen-properties')).toBeTruthy();
    expect(getByTestId('main-floating-tab-bar')).toBeTruthy();
  });

  it('switches tabs when pressing FloatingTabBar items', async () => {
    const { findByTestId, getByTestId } = renderWithProviders();

    fireEvent.press(await findByTestId('main-floating-tab-bar-tab-compare'));
    expect(await findByTestId('screen-compare')).toBeTruthy();

    fireEvent.press(getByTestId('main-floating-tab-bar-tab-visit'));
    expect(await findByTestId('screen-visit')).toBeTruthy();

    fireEvent.press(getByTestId('main-floating-tab-bar-tab-profile'));
    expect(await findByTestId('screen-profile')).toBeTruthy();
  });
  it('navigates to AddPropertyScreen when pressing the add FAB', async () => {
    const { findByTestId } = renderWithProviders();

    fireEvent.press(await findByTestId('main-add-property-button'));
    expect(await findByTestId('screen-add-property')).toBeTruthy();
  });
});
