import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PropertiesListScreen } from './PropertiesListScreen';
import { useAppStore } from '../store/useAppStore';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

const initialState = useAppStore.getState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
});

describe('PropertiesListScreen ad banner', () => {
  it('shows the bottom ad strip and the in-list native ad when ads have not been removed', () => {
    render(<PropertiesListScreen />);
    // one for the sticky bottom strip, one for the native ad card in the list
    expect(screen.getAllByText('Publicité')).toHaveLength(2);
  });

  it('hides both ad formats once ads are removed', () => {
    useAppStore.getState().setAdsRemoved(true);
    render(<PropertiesListScreen />);
    expect(screen.queryAllByText('Publicité')).toHaveLength(0);
  });
});
