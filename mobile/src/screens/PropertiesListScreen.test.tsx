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
  it('shows the ad strip when ads have not been removed', () => {
    render(<PropertiesListScreen />);
    expect(screen.getByText('Publicité')).toBeTruthy();
  });

  it('hides the ad strip once ads are removed', () => {
    useAppStore.getState().setAdsRemoved(true);
    render(<PropertiesListScreen />);
    expect(screen.queryByText('Publicité')).toBeNull();
  });
});
