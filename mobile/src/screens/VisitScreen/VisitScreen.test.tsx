import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { createAppStore } from '../../store';
import { VisitScreen } from './VisitScreen';

describe('VisitScreen', () => {
  it('renders empty state when no visits are planned', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof VisitScreen>['navigation']
    >;

    const { getByTestId } = render(
      <Provider store={store}>
        <VisitScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('screen-visit')).toBeTruthy();
    expect(getByTestId('visit-empty-card')).toBeTruthy();
    fireEvent.press(getByTestId('visit-add-button'));
    expect(navigate).toHaveBeenCalledWith('AddProperty');
  });

  it('lists properties to visit and navigates to PropertyDetail', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: {
          p1: {
            id: 'p1',
            title: '14 rue de la Paix',
            postalCode: '69001',
            city: 'Lyon',
            status: 'to_visit',
            tags: [],
            photos: [],
            documents: [],
          },
        },
      },
    });
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof VisitScreen>['navigation']
    >;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <VisitScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('visit-list')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();
    fireEvent.press(getByTestId('visit-open-p1'));
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });
  });
});
