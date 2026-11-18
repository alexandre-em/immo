import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { createAppStore } from '../../store';
import { PurchaseScreen } from './PurchaseScreen';
describe('PurchaseScreen', () => {
  it('renders header, credits balance, and remove-ads offer', () => {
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
    expect(getByTestId('remove-ads-card')).toBeTruthy();
    fireEvent.press(getByTestId('remove-ads-card-button'));
    expect(getByText('Publicités supprimées')).toBeTruthy();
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
