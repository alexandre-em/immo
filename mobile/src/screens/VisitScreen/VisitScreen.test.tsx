import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { VisitScreen } from './VisitScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

jest.mock('../../services/mediaPicker', () => ({
  takePhoto: jest.fn(),
  pickPhoto: jest.fn(),
  pickDocument: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('VisitScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
  });

  it('renders empty state when no to_visit properties exist', () => {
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

  it('opens compact accordion visit mode, estimates work, saves environment, and marks visited', async () => {
    const baseProperty = {
      id: 'p1',
      title: '14 rue de la Paix',
      kind: 'apartment' as const,
      postalCode: '69001',
      city: 'Lyon',
      price: 300000,
      surface: 60,
      rooms: 3,
      status: 'to_visit' as const,
      nextVisitAt: '2026-12-10T10:00:00.000Z',
      tags: ['Lumineux'],
      photos: ['p1.jpg'],
      documents: [],
      notes: '',
    };

    mockedApiRequest.mockResolvedValueOnce({
      ...baseProperty,
      surface: 65,
      status: 'visited',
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

    const { getByTestId, getByText, queryByTestId } = render(
      <Provider store={store}>
        <VisitScreen navigation={navigation} />
      </Provider>,
    );

    expect(getByTestId('visit-list')).toBeTruthy();
    expect(getByText('14 rue de la Paix')).toBeTruthy();

    fireEvent.press(getByTestId('visit-card-p1'));
    expect(getByTestId('active-visit-editor')).toBeTruthy();

    // Section 1: capture (open by default)
    fireEvent.press(getByText('Chauffage central'));

    // Section 2: works
    fireEvent.press(getByTestId('visit-section-works'));
    fireEvent.press(getByText('Peinture / murs'));
    expect(getByTestId('visit-work-estimate')).toBeTruthy();

    // Section 3: environment presets
    fireEvent.press(getByTestId('visit-section-environment'));
    fireEvent.press(getByText('Parties communes propres'));
    fireEvent.press(getByText('Très calme'));
    fireEvent.press(getByText('Transports proches'));

    // Section 4: details correction
    fireEvent.press(getByTestId('visit-section-details'));
    fireEvent.changeText(getByTestId('visit-surface-input'), '65');

    fireEvent.press(getByTestId('visit-complete-button'));

    await waitFor(
      () => {
        expect(mockedApiRequest).toHaveBeenCalledWith(
          '/properties/p1',
          expect.objectContaining({
            method: 'PATCH',
            body: expect.stringContaining('Chauffage central'),
          }),
        );
        expect(mockedApiRequest).toHaveBeenCalledWith(
          '/properties/p1',
          expect.objectContaining({
            method: 'PATCH',
            body: expect.stringContaining(
              '[Copropriété] Parties communes propres',
            ),
          }),
        );
      },
      { timeout: 3000 },
    );

    await waitFor(
      () => {
        expect(queryByTestId('active-visit-editor')).toBeNull();
      },
      { timeout: 3000 },
    );
  });
});
