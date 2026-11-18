import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { RemoveAdsCard } from './RemoveAdsCard';
describe('RemoveAdsCard', () => {
  it('renders offer details and triggers onPurchase', () => {
    const onPurchase = jest.fn();
    const { getByTestId, getByText } = render(
      <RemoveAdsCard onPurchase={onPurchase} />,
    );
    expect(getByText('Supprimer les publicités')).toBeTruthy();
    expect(getByText('4,99 € TTC')).toBeTruthy();
    fireEvent.press(getByTestId('remove-ads-card-button'));
    expect(onPurchase).toHaveBeenCalledTimes(1);
  });
  it('disables button when already ad-free', () => {
    const onPurchase = jest.fn();
    const { getByTestId, getByText } = render(
      <RemoveAdsCard isAdFree onPurchase={onPurchase} />,
    );
    expect(getByText('Publicités supprimées')).toBeTruthy();
    fireEvent.press(getByTestId('remove-ads-card-button'));
    expect(onPurchase).not.toHaveBeenCalled();
  });
});
