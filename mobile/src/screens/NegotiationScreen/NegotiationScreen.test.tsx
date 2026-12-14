import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { apiRequest } from '../../services/apiClient';
import { createAppStore } from '../../store';
import { NegotiationScreen } from './NegotiationScreen';

jest.mock('../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('NegotiationScreen', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
  });
  it('simulates discount presets and builds dossier arguments', () => {
    const baseState = createAppStore().getState();
    const store = createAppStore({
      properties: {
        ...baseState.properties,
        ids: ['p1'],
        items: {
          p1: {
            id: 'p1',
            title: '14 rue de la Paix',
            price: 300000,
            dpe: 'F',
            status: 'negotiating',
            tags: ['Travaux toiture'],
            photos: [],
            documents: [],
          },
        },
      },
    });
    const route = {
      key: 'Negotiation-1',
      name: 'Negotiation',
      params: { propertyId: 'p1' },
    } as const;

    const { getByTestId, getByText } = render(
      <Provider store={store}>
        <NegotiationScreen route={route} />
      </Provider>,
    );

    expect(getByTestId('screen-negotiation')).toBeTruthy();
    expect(getByTestId('negotiation-arg-0').props.children.join('')).toContain(
      'DPE F',
    );
    expect(getByText(/Travaux toiture/)).toBeTruthy();

    fireEvent.press(getByText('-10 %'));
    expect(getByTestId('negotiation-target-offer').props.children).toContain(
      '270',
    );
  });

  it('calls goBack when back button is pressed', () => {
    const store = createAppStore();
    const goBack = jest.fn();
    const navigation = { goBack } as unknown as NonNullable<
      React.ComponentProps<typeof NegotiationScreen>['navigation']
    >;
    const { getByLabelText } = render(
      <Provider store={store}>
        <NegotiationScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByLabelText('Retour'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });
  it('navigates to Purchase when balance is 0 and unlock is pressed', () => {
    const store = createAppStore();
    const navigate = jest.fn();
    const navigation = { navigate } as unknown as NonNullable<
      React.ComponentProps<typeof NegotiationScreen>['navigation']
    >;

    const { getByTestId } = render(
      <Provider store={store}>
        <NegotiationScreen navigation={navigation} />
      </Provider>,
    );

    fireEvent.press(getByTestId('negotiation-unlock-button'));
    expect(navigate).toHaveBeenCalledWith('Purchase');
  });

  it('debits 1 credit and unlocks AI strategy when balance >= 1', async () => {
    mockedApiRequest.mockResolvedValueOnce({ balance: 2 });
    const baseState = createAppStore().getState();
    const store = createAppStore({
      credits: {
        ...baseState.credits,
        balance: 3,
      },
    });

    const { getByTestId } = render(
      <Provider store={store}>
        <NegotiationScreen />
      </Provider>,
    );

    fireEvent.press(getByTestId('negotiation-unlock-button'));

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith('/credits/debit', {
        method: 'POST',
        body: JSON.stringify({
          amount: 1,
          referenceId: 'ai_negotiation:default',
        }),
      });
      expect(getByTestId('negotiation-ai-result')).toBeTruthy();
    });
  });
});
