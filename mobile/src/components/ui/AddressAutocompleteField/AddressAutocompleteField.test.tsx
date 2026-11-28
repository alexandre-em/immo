import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';

import { AddressAutocompleteField } from './AddressAutocompleteField';

describe('AddressAutocompleteField', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('fetches suggestions and emits selected address with postalCode, city and GPS', async () => {
    const fetchSuggestions = jest.fn().mockResolvedValueOnce([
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
    const onChangeText = jest.fn();
    const onSelectSuggestion = jest.fn();

    const { getByTestId, rerender } = render(
      <AddressAutocompleteField
        value=""
        onChangeText={onChangeText}
        onSelectSuggestion={onSelectSuggestion}
        fetchSuggestions={fetchSuggestions}
        debounceMs={200}
      />,
    );

    rerender(
      <AddressAutocompleteField
        value="14 rue"
        onChangeText={onChangeText}
        onSelectSuggestion={onSelectSuggestion}
        fetchSuggestions={fetchSuggestions}
        debounceMs={200}
      />,
    );

    await act(async () => {
      jest.advanceTimersByTime(250);
    });

    await waitFor(() => {
      expect(getByTestId('address-autocomplete-option-0')).toBeTruthy();
    });

    fireEvent.press(getByTestId('address-autocomplete-option-0'));
    expect(onChangeText).toHaveBeenCalledWith('14 Rue de la Paix');
    expect(onSelectSuggestion).toHaveBeenCalledWith(
      expect.objectContaining({
        postalCode: '69001',
        city: 'Lyon',
        latitude: 45.764,
        longitude: 4.8357,
      }),
    );
  });
});
