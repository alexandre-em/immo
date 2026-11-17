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
  it('renders header and interactive DoorFilterBar updating tracked subtitle', () => {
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

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <AllPropertiesScreen />
      </Provider>,
    );

    expect(getByTestId('screen-all-properties')).toBeTruthy();
    expect(getByText('Tous mes biens')).toBeTruthy();
    expect(getByText('3 biens suivis')).toBeTruthy();

    const visitedCol = getByTestId('door-filter-col-visited');
    fireEvent.press(visitedCol);
    expect(visitedCol.props.accessibilityState).toEqual({ selected: true });
    expect(getByText('2 biens suivis')).toBeTruthy();

    fireEvent.press(visitedCol);
    expect(visitedCol.props.accessibilityState).toEqual({ selected: false });
    expect(getByText('3 biens suivis')).toBeTruthy();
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
