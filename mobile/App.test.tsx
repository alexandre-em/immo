import React from 'react';
import { render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { AppShell } from './App';
import { store } from './src/store';
import {
  fetchCreditsBalanceThunk,
  fetchEntitlementsThunk,
} from './src/store/slices/creditsSlice';
import { ThemeProvider } from './src/theme/ThemeProvider';

jest.mock('./src/navigation', () => ({
  RootNavigator: () => null,
}));

jest.mock('./src/store/slices/creditsSlice', () => {
  const actual = jest.requireActual('./src/store/slices/creditsSlice');
  return {
    ...actual,
    fetchEntitlementsThunk: jest.fn(() => ({
      type: 'credits/fetchEntitlements/mock',
    })),
    fetchCreditsBalanceThunk: jest.fn(() => ({
      type: 'credits/fetchBalance/mock',
    })),
  };
});

describe('AppShell bootstrap hydration', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('dispatches entitlements and credits balance thunks on mount', () => {
    render(
      <Provider store={store}>
        <ThemeProvider persist={false}>
          <AppShell />
        </ThemeProvider>
      </Provider>,
    );

    expect(fetchEntitlementsThunk).toHaveBeenCalledTimes(1);
    expect(fetchCreditsBalanceThunk).toHaveBeenCalledTimes(1);
  });
});
