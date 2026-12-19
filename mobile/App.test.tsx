import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { AppShell } from './App';
import { store } from './src/store';
import {
  fetchCreditsBalanceThunk,
  fetchEntitlementsThunk,
} from './src/store/slices/creditsSlice';
import { fetchPropertiesThunk } from './src/store/slices/propertiesSlice';
import { ThemeProvider } from './src/theme/ThemeProvider';

jest.mock('./src/services/authService', () => ({
  ensureAnonymousSession: jest.fn(() => Promise.resolve(null)),
}));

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

jest.mock('./src/store/slices/propertiesSlice', () => {
  const actual = jest.requireActual('./src/store/slices/propertiesSlice');
  return {
    ...actual,
    fetchPropertiesThunk: jest.fn(() => ({
      type: 'properties/fetchAll/mock',
    })),
  };
});

describe('AppShell bootstrap hydration', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('dispatches entitlements and credits balance thunks on mount', async () => {
    render(
      <Provider store={store}>
        <ThemeProvider persist={false}>
          <AppShell />
        </ThemeProvider>
      </Provider>,
    );

    await waitFor(() => {
      expect(fetchEntitlementsThunk).toHaveBeenCalledTimes(1);
      expect(fetchCreditsBalanceThunk).toHaveBeenCalledTimes(1);
      expect(fetchPropertiesThunk).toHaveBeenCalledTimes(1);
    });
  });
});
