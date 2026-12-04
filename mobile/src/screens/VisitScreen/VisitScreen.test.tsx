import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { VisitScreen } from './VisitScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('VisitScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
  });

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

  it('saves quick note via Redux thunk and navigates to PropertyDetail', async () => {
    const baseProperty = {
      id: 'p1',
      title: '14 rue de la Paix',
      postalCode: '69001',
      city: 'Lyon',
      status: 'to_visit' as const,
      nextVisitAt: '2026-12-10T10:00:00.000Z',
      tags: ['Lumineux'],
      photos: ['p1.jpg'],
      documents: [],
      notes: '',
    };

    mockedApiRequest.mockResolvedValueOnce({
      ...baseProperty,
      notes: 'Très calme',
    });

    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: { p1: baseProperty },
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

    fireEvent.press(getByTestId('visit-note-toggle-p1'));
    fireEvent.changeText(getByTestId('visit-note-input-p1'), 'Très calme');
    fireEvent.press(getByTestId('visit-note-save-p1'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties/p1',
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ notes: 'Très calme' }),
        }),
      );
    });

    fireEvent.press(getByTestId('visit-open-p1'));
    expect(navigate).toHaveBeenCalledWith('PropertyDetail', {
      propertyId: 'p1',
    });
  });
});
