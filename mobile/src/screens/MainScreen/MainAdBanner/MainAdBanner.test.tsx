import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { MainAdBanner } from './MainAdBanner';

describe('MainAdBanner', () => {
  it('renders ad label and remove-ads CTA', () => {
    const { getByText } = render(<MainAdBanner />);

    expect(getByText('Publicité')).toBeTruthy();
    expect(getByText('Retirer les pubs · 4,99 € + 1 analyse IA')).toBeTruthy();
  });

  it('calls onPress when tapped', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(<MainAdBanner onPress={onPress} />);

    fireEvent.press(getByTestId('main-ad-banner'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
