import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import type { Property } from '../../types/property';
import { AllPropertiesScreen } from './AllPropertiesScreen';

const makeProperty = (id: string, status: Property['status']): Property => ({
  id,
  title: `Bien ${id}`,
  status,
  tags: [],
  photos: [],
  documents: [],
});

describe('AllPropertiesScreen', () => {
  it('filters property list when DoorFilterBar stage is toggled and resets on Tout afficher', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'to_visit'),
          p2: makeProperty('p2', 'visited'),
          p3: makeProperty('p3', 'visited'),
          p4: makeProperty('p4', 'abandoned'),
        },
        ids: ['p1', 'p2', 'p3', 'p4'],
      },
    });

    const { getByTestId, getByText, queryByTestId } = render(
      <Provider store={store}>
        <AllPropertiesScreen />
      </Provider>,
    );

    expect(getByTestId('screen-all-properties')).toBeTruthy();
    expect(getByText('Tous mes biens')).toBeTruthy();
    expect(getByText('3 biens suivis')).toBeTruthy();
    expect(getByTestId('all-properties-list-card-p1')).toBeTruthy();
    expect(getByTestId('all-properties-list-card-p2')).toBeTruthy();

    fireEvent.press(getByTestId('door-filter-col-visited'));
    expect(getByText('2 biens suivis')).toBeTruthy();
    expect(queryByTestId('all-properties-list-card-p1')).toBeNull();
    expect(getByTestId('all-properties-list-card-p2')).toBeTruthy();

    fireEvent.press(getByTestId('door-filter-col-offered'));
    expect(getByTestId('all-properties-list-empty-filtered')).toBeTruthy();

    fireEvent.press(getByText('Tout afficher'));
    expect(getByText('3 biens suivis')).toBeTruthy();
    expect(getByTestId('all-properties-list-card-p1')).toBeTruthy();
  });

  it('navigates to PropertyDetail when a card is pressed', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        items: {
          p1: makeProperty('p1', 'visited'),
        },
        ids: ['p1'],
      },
    });
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof AllPropertiesScreen>['navigation']
    >;

    const { getByTestId } = render(
      <Provider store={store}>
        <AllPropertiesScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('all-properties-list-card-p1'));
    expect(store.getState().properties.selectedId).toBe('p1');
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof AllPropertiesScreen>['navigation']
    >;

    const { getByLabelText } = render(
      <Provider store={store}>
        <AllPropertiesScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
