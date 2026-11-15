import React from 'react';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { MainScreen } from './MainScreen';

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('MainScreen', () => {
  it('renders MainHeader with credits balance from Redux store', () => {
    const store = createAppStore({
      credits: {
        balance: 14,
        requests: {
          fetchBalance: { status: 'idle', error: null },
          grant: { status: 'idle', error: null },
          debit: { status: 'idle', error: null },
        },
      },
    });

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
          <MainScreen />
        </SafeAreaProvider>
      </Provider>,
    );

    expect(getByTestId('screen-properties')).toBeTruthy();
    expect(getByTestId('main-header')).toBeTruthy();
    expect(getByText('14 crédits')).toBeTruthy();
  });
});
