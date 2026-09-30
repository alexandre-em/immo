import React from 'react';
import { Alert } from 'react-native';
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react-native';
import { PurchasesScreen } from './PurchasesScreen';
import { useAppStore } from '../store/useAppStore';
import { AD_VIEWS_PER_CREDIT, CREDITS_PACKS } from '../services/purchases';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));

const initialState = useAppStore.getState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('PurchasesScreen', () => {
  it('shows the remove-ads price when not purchased and the balance line', () => {
    render(<PurchasesScreen />);

    expect(screen.getByText('1,50 €')).toBeTruthy();
    expect(screen.getByText('Solde : 0 crédits')).toBeTruthy();
  });

  it('flips the remove-ads row to the owned state after purchase', async () => {
    render(<PurchasesScreen />);

    fireEvent.press(screen.getByText('1,50 €'));

    await waitFor(() => {
      expect(screen.getByText('Achetée ✓')).toBeTruthy();
    });
    expect(useAppStore.getState().adsRemoved).toBe(true);
  });

  it('renders a tappable card per credits pack', () => {
    render(<PurchasesScreen />);

    for (const pack of CREDITS_PACKS) {
      expect(screen.getByText(String(pack.credits))).toBeTruthy();
      expect(screen.getByText(pack.priceLabel)).toBeTruthy();
    }
  });

  it('updates the balance after buying a credits pack', async () => {
    render(<PurchasesScreen />);
    const pack = CREDITS_PACKS[0];

    fireEvent.press(screen.getByText(pack.priceLabel));

    await waitFor(() => {
      expect(screen.getByText(`Solde : ${pack.credits} crédits`)).toBeTruthy();
    });
  });

  it('only grants a credit after the required number of ad views', async () => {
    render(<PurchasesScreen />);

    for (let i = 1; i < AD_VIEWS_PER_CREDIT; i++) {
      fireEvent.press(screen.getByText('Regarder une pub'));
      await waitFor(() => {
        expect(screen.getByText('Regarder une pub')).toBeTruthy();
      });
      expect(useAppStore.getState().credits).toBe(0);
      expect(useAppStore.getState().adRewardProgress).toBe(i);
    }

    fireEvent.press(screen.getByText('Regarder une pub'));

    await waitFor(() => {
      expect(useAppStore.getState().credits).toBe(1);
    });
    expect(useAppStore.getState().adRewardProgress).toBe(0);
    expect(screen.getByText('Solde : 1 crédits')).toBeTruthy();
  });

  it('calls restorePurchases and shows a confirmation alert', async () => {
    render(<PurchasesScreen />);

    fireEvent.press(screen.getByText('Restaurer mes achats'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Restauration',
        'Aucun achat trouvé pour ce compte.',
      );
    });
  });
});
