import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { PurchaseScreen } from './PurchaseScreen';

describe('PurchaseScreen', () => {
  it('renders header, credits balance, packs, remove-ads offer, rewarded card and restore action', () => {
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
    expect(getByTestId('credit-packs-section')).toBeTruthy();
    expect(getByTestId('remove-ads-card')).toBeTruthy();
    expect(getByTestId('purchase-rewarded-card')).toBeTruthy();
    expect(getByTestId('purchase-restore-button')).toBeTruthy();

    fireEvent.press(getByTestId('credit-pack-pack_3-button'));
    expect(getByTestId('purchase-balance-value').props.children).toEqual([
      8,
      ' ',
      'crédits IA',
    ]);

    fireEvent.press(getByTestId('remove-ads-card-button'));
    expect(getByText('Publicités supprimées')).toBeTruthy();

    fireEvent.press(getByTestId('purchase-rewarded-button'));
    expect(getByText('1/10')).toBeTruthy();

    fireEvent.press(getByTestId('purchase-restore-button'));
    expect(getByText('Vos achats précédents ont été vérifiés.')).toBeTruthy();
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
