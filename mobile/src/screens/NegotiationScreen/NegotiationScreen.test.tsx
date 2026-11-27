import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { NegotiationScreen } from './NegotiationScreen';

describe('NegotiationScreen', () => {
  it('renders header, asking price from store and arguments placeholder', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: {
          p1: {
            id: 'p1',
            title: '14 rue de la Paix',
            price: 320000,
            status: 'negotiating',
            tags: [],
            photos: [],
            documents: [],
          },
        },
      },
    });
    const route = {
      key: 'Negotiation-1',
      name: 'Negotiation',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <NegotiationScreen route={route} />
      </Provider>,
    );

    expect(getByTestId('screen-negotiation')).toBeTruthy();
    expect(getByTestId('negotiation-header')).toBeTruthy();
    expect(getByText('Négociation')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();
    expect(getByTestId('negotiation-price-card')).toBeTruthy();
    expect(getByTestId('negotiation-arguments-card')).toBeTruthy();
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof NegotiationScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <NegotiationScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
