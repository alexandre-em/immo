import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { PurchaseScreen } from './PurchaseScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));
jest.mock('../../services/rewardedAdService', () => ({
  showRewardedAd: jest.fn().mockResolvedValue({ earned: true }),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('PurchaseScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedApiRequest.mockResolvedValue({ userId: 'u1', types: [] });
  });

  it('renders header, credits balance, packs, remove-ads offer, rewarded card and wires Redux thunks', async () => {
    mockedApiRequest
      .mockResolvedValueOnce({ userId: 'u1', types: [] })
      .mockResolvedValueOnce({
        userId: 'u1',
        progressCount: 0,
        targetCount: 10,
        lastRewardDate: null,
        canClaimToday: true,
        balance: 5,
      })
      .mockResolvedValueOnce({ userId: 'u1', balance: 8 })
      .mockResolvedValueOnce({ userId: 'u1', types: ['ads_removed'] })
      .mockResolvedValueOnce({ userId: 'u1', balance: 9 })
      .mockResolvedValueOnce({
        userId: 'u1',
        progressCount: 1,
        targetCount: 10,
        lastRewardDate: '2026-12-31',
        canClaimToday: false,
        grantedCredit: false,
        alreadyClaimedToday: false,
        balance: 9,
      })
      .mockResolvedValueOnce({ userId: 'u1', types: ['ads_removed'] })
      .mockResolvedValueOnce({ userId: 'u1', balance: 9 });

    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: { ...baseState.credits, balance: 5 },
    });
    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <PurchaseScreen />
      </Provider>,
    );

    expect(getByTestId('screen-purchase')).toBeTruthy();
    expect(getByTestId('purchase-header')).toBeTruthy();
    expect(getByText('Crédits & Boutique')).toBeTruthy();
    expect(getByTestId('purchase-balance-value').props.children).toEqual([
      5,
      ' ',
      'crédits IA',
    ]);

    fireEvent.press(getByTestId('credit-pack-pack_3-button'));
    await waitFor(() => {
      expect(getByTestId('purchase-balance-value').props.children).toEqual([
        8,
        ' ',
        'crédits IA',
      ]);
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/credits/grant',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"reason":"purchase"'),
      }),
    );

    fireEvent.press(getByTestId('remove-ads-card-button'));
    await waitFor(() => {
      expect(getByText('Publicités supprimées')).toBeTruthy();
      expect(store.getState().credits.isAdFree).toBe(true);
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/entitlements/grant',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ type: 'ads_removed' }),
      }),
    );

    fireEvent.press(getByTestId('purchase-rewarded-button'));
    await waitFor(() => {
      expect(getByText('1/10')).toBeTruthy();
    });

    fireEvent.press(getByTestId('purchase-restore-button'));
    await waitFor(() => {
      expect(getByText('Vos achats précédents ont été vérifiés.')).toBeTruthy();
    });
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PurchaseScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <PurchaseScreen navigation={navigation} />
      </Provider>,
    );
    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
