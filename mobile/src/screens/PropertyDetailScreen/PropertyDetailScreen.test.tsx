import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { PropertyDetailScreen } from './PropertyDetailScreen';

describe('PropertyDetailScreen', () => {
  it('renders property summary from store and navigates to Negotiation', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: {
          p1: {
            id: 'p1',
            title: '14 rue de la Paix',
            city: 'Lyon',
            price: 320000,
            surface: 68,
            rooms: 3,
            status: 'visited',
            dpe: 'C',
            tags: [],
            photos: ['photo1.jpg'],
            documents: [],
          },
        },
      },
    });
    const navigate = jest.fn();
    const goBack = jest.fn();
    const navigation = { navigate, goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PropertyDetailScreen>['navigation']
    >;
    const route = {
      key: 'PropertyDetail-1',
      name: 'PropertyDetail',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <PropertyDetailScreen navigation={navigation} route={route} />
      </Provider>,
    );

    expect(getByTestId('screen-property-detail')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();
    expect(getByText('Visité')).toBeTruthy();
    expect(getByTestId('property-detail-metrics').props.children).toBe(
      '68 m² · 3 pièces · DPE C',
    );

    fireEvent.press(getByTestId('property-detail-negotiation-button'));
    expect(navigate).toHaveBeenCalledWith('Negotiation', { propertyId: 'p1' });
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof PropertyDetailScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <PropertyDetailScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
