import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { PROFILE_BUDGET_STORAGE_KEY, ProfileScreen } from './ProfileScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('ProfileScreen', () => {
  it('saves ideal/max budget, switches theme and navigates to Purchase', async () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: { ...baseState.credits, balance: 7, isAdFree: true },
    });
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof ProfileScreen>['navigation']
    >;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <ThemeProvider initialMode="light" persist={false}>
          <ProfileScreen navigation={navigation} />
        </ThemeProvider>
      </Provider>,
    );

    expect(getByTestId('screen-profile')).toBeTruthy();
    expect(getByTestId('profile-budget-card')).toBeTruthy();
    expect(getByTestId('profile-theme-card')).toBeTruthy();
    expect(getByText('Sans pub')).toBeTruthy();

    fireEvent.changeText(getByTestId('profile-budget-ideal-input'), '280000');
    fireEvent.changeText(getByTestId('profile-budget-max-input'), '330000');
    fireEvent.press(getByTestId('profile-budget-save-button'));

    await waitFor(() => {
      expect(getByTestId('profile-budget-saved')).toBeTruthy();
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        PROFILE_BUDGET_STORAGE_KEY,
        JSON.stringify({ ideal: '280000', max: '330000' }),
      );
    });

    fireEvent.press(getByText('Sombre'));
    fireEvent.press(getByTestId('profile-purchase-button'));
    expect(navigate).toHaveBeenCalledWith('Purchase');
  });
  it('deletes account data via DELETE /account and clears local storage', async () => {
    mockedApiRequest.mockResolvedValueOnce({ deletedPropertiesCount: 2 });
    const removeSpy = jest
      .spyOn(AsyncStorage, 'removeItem')
      .mockResolvedValue();
    const store = createAppStore();

    const { getByTestId } = render(
      <Provider store={store}>
        <ThemeProvider persist={false}>
          <ProfileScreen />
        </ThemeProvider>
      </Provider>,
    );

    fireEvent.press(getByTestId('profile-delete-account-button'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith('/account', {
        method: 'DELETE',
      });
      expect(removeSpy).toHaveBeenCalledTimes(2);
      expect(getByTestId('profile-account-deleted')).toBeTruthy();
    });
  });
});
