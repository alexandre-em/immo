import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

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
  });

  it('validates required title and creates property via Redux thunk', async () => {
    mockedApiRequest.mockResolvedValueOnce({
      id: 'prop-new',
      title: '14 rue de la Paix',
      city: 'Lyon',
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

    expect(getByText('Checklist Appartement préparée')).toBeTruthy();
    fireEvent.press(getByText('Maison'));
    expect(getByText('Checklist Maison préparée')).toBeTruthy();

    fireEvent.press(getByTestId('add-property-submit-button'));
    expect(
      getByText("L'adresse ou l'intitulé du bien est requis."),
    ).toBeTruthy();
    expect(mockedApiRequest).not.toHaveBeenCalled();

    fireEvent.changeText(
      getByTestId('add-property-title-input'),
      '14 rue de la Paix',
    );
    fireEvent.changeText(getByTestId('add-property-city-input'), 'Lyon');
    fireEvent.changeText(getByTestId('add-property-price-input'), '320000');
    fireEvent.changeText(getByTestId('add-property-surface-input'), '68');
    fireEvent.changeText(getByTestId('add-property-rooms-input'), '3');

    fireEvent.press(getByTestId('add-property-submit-button'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledTimes(1);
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
