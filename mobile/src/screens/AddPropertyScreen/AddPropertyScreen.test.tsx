import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import * as addressAutocomplete from '../../services/addressAutocomplete';
import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { AddPropertyScreen } from './AddPropertyScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('AddPropertyScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('autocompletes address, fills postalCode/city/GPS and submits via Redux thunk', async () => {
    jest
      .spyOn(addressAutocomplete, 'searchAddressSuggestions')
      .mockResolvedValueOnce([
        {
          id: 'ban-1',
          label: '14 Rue de la Paix 69001 Lyon',
          street: '14 Rue de la Paix',
          postalCode: '69001',
          city: 'Lyon',
          latitude: 45.764,
          longitude: 4.8357,
        },
      ]);

    mockedApiRequest.mockResolvedValueOnce({
      id: 'prop-new',
      title: '14 Rue de la Paix',
      postalCode: '69001',
      city: 'Lyon',
      latitude: 45.764,
      longitude: 4.8357,
      price: 320000,
      surface: 68,
      rooms: 3,
      status: 'to_visit',
      tags: [],
      photos: [],
      documents: [],
    });

    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof AddPropertyScreen>['navigation']
    >;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <AddPropertyScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('add-property-submit-button'));
    expect(
      getByText("L'adresse ou l'intitulé du bien est requis."),
    ).toBeTruthy();

    fireEvent.changeText(getByTestId('add-property-title-input'), '14 rue');
    await act(async () => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(getByTestId('add-property-title-input-option-0')).toBeTruthy();
    });

    fireEvent.press(getByTestId('add-property-title-input-option-0'));

    expect(getByTestId('add-property-postal-code-input').props.value).toBe(
      '69001',
    );
    expect(getByTestId('add-property-city-input').props.value).toBe('Lyon');
    expect(getByTestId('add-property-gps-hint')).toBeTruthy();

    fireEvent.changeText(getByTestId('add-property-price-input'), '320000');
    fireEvent.changeText(getByTestId('add-property-surface-input'), '68');
    fireEvent.changeText(getByTestId('add-property-rooms-input'), '3');

    fireEvent.press(getByTestId('add-property-submit-button'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith(
        '/properties',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"postalCode":"69001"'),
        }),
      );
      expect(goBack).toHaveBeenCalledTimes(1);
    });
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof AddPropertyScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <AddPropertyScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
});
