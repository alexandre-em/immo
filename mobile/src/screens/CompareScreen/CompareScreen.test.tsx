import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { PROFILE_BUDGET_STORAGE_KEY } from '../ProfileScreen';
import { CompareScreen } from './CompareScreen';

describe('CompareScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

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

  it('renders selector for 3 properties, switches comparison and shows budget badges', async () => {
    jest
      .spyOn(AsyncStorage, 'getItem')
      .mockResolvedValueOnce(
        JSON.stringify({ ideal: '290000', max: '330000' }),
      );

    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1', 'p2', 'p3'],
        items: {
          p1: {
            id: 'p1',
            title: 'Bien A',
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
            title: 'Bien B',
            price: 280000,
            surface: 70,
            rooms: 3,
            status: 'to_visit',
            dpe: 'D',
            tags: [],
            photos: [],
            documents: [],
          },
          p3: {
            id: 'p3',
            title: 'Bien C',
            price: 360000,
            surface: 80,
            rooms: 4,
            status: 'negotiating',
            dpe: 'B',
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

    expect(getByTestId('compare-selector-row')).toBeTruthy();
    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalledWith(
        PROFILE_BUDGET_STORAGE_KEY,
      );
      expect(getByText('Dans l’idéal')).toBeTruthy();
      expect(getByText('Sous le max')).toBeTruthy();
    });

    fireEvent.press(getByText('Bien C'));
    expect(getByText('Hors budget')).toBeTruthy();
  });
});
