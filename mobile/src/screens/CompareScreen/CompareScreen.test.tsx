import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { CompareScreen } from './CompareScreen';

describe('CompareScreen', () => {
  it('renders empty guidance when fewer than 2 properties exist', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof CompareScreen>['navigation']
    >;

    const { getByTestId } = render(
      <Provider store={store}>
        <CompareScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('screen-compare')).toBeTruthy();
    expect(getByTestId('compare-empty-card')).toBeTruthy();
    fireEvent.press(getByTestId('compare-add-button'));
    expect(navigate).toHaveBeenCalledWith('AddProperty');
  });

  it('renders side-by-side cards when 2 properties are tracked', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1', 'p2'],
        items: {
          p1: {
            id: 'p1',
            title: '14 rue de la Paix',
            price: 300000,
            surface: 60,
            rooms: 3,
            status: 'visited',
            dpe: 'C',
            tags: [],
            photos: [],
            documents: [],
          },
          p2: {
            id: 'p2',
            title: '8 avenue Jean Jaurès',
            price: 280000,
            surface: 70,
            rooms: 3,
            status: 'to_visit',
            dpe: 'D',
            tags: [],
            photos: [],
            documents: [],
          },
        },
      },
    });

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <CompareScreen />
      </Provider>,
    );

    expect(getByTestId('compare-pair-grid')).toBeTruthy();
    expect(getByTestId('compare-card-0')).toBeTruthy();
    expect(getByTestId('compare-card-1')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();
    expect(getByText('8 avenue Jean Jaurès')).toBeTruthy();
  });
});
