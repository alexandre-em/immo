import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { CreditPacksSection, DEFAULT_CREDIT_PACKS } from './CreditPacksSection';

describe('CreditPacksSection', () => {
  it('renders all 3 credit packs and triggers onSelectPack', () => {
    const onSelectPack = jest.fn();
    const { getByTestId, getByText } = render(
      <CreditPacksSection onSelectPack={onSelectPack} />,
    );

    expect(getByTestId('credit-packs-section')).toBeTruthy();
    expect(getByText('Populaire')).toBeTruthy();

    for (const pack of DEFAULT_CREDIT_PACKS) {
      expect(getByTestId(`credit-packs-section-${pack.id}`)).toBeTruthy();
    }

    fireEvent.press(getByTestId('credit-pack-pack_10-button'));
    expect(onSelectPack).toHaveBeenCalledTimes(1);
    expect(onSelectPack).toHaveBeenCalledWith(DEFAULT_CREDIT_PACKS[1]);
  });
});
