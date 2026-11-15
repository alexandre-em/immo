import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { doorArc, lightColors } from '../../../theme/tokens';
import { PropertyCard } from './PropertyCard';

describe('PropertyCard', () => {
  it('renders address, subtitle, price, rank badge, door status, and document progress segments', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <PropertyCard
        testID="prop-card"
        address="12 rue des Lilas, Lyon 6e"
        subtitle="Appartement · 3 pièces · 62 m²"
        price="285 000 €"
        status="visited"
        rank={1}
        documentsReceived={4}
        documentsPending={1}
        documentsTotal={7}
        transactionType="Achat"
        onPress={onPress}
      />,
    );

    expect(getByTestId('prop-card-address').props.children).toBe(
      '12 rue des Lilas, Lyon 6e',
    );
    expect(getByTestId('prop-card-subtitle').props.children).toBe(
      'Appartement · 3 pièces · 62 m²',
    );
    expect(getByTestId('prop-card-price').props.children).toBe('285 000 €');
    expect(getByTestId('prop-card-docs-count').props.children).toBe('4/7');
    expect(getByTestId('prop-card-rank')).toBeTruthy();

    const cardStyle = StyleSheet.flatten(getByTestId('prop-card').props.style);
    expect(cardStyle).toEqual(
      expect.objectContaining({
        ...doorArc.card,
        backgroundColor: lightColors.papier,
      }),
    );

    // 4 reçus (persienne), 1 en attente (safran), 2 manquants (trait)
    expect(
      StyleSheet.flatten(getByTestId('prop-card-segment-0').props.style)
        .backgroundColor,
    ).toBe(lightColors.persienne);
    expect(
      StyleSheet.flatten(getByTestId('prop-card-segment-3').props.style)
        .backgroundColor,
    ).toBe(lightColors.persienne);
    expect(
      StyleSheet.flatten(getByTestId('prop-card-segment-4').props.style)
        .backgroundColor,
    ).toBe(lightColors.safran);
    expect(
      StyleSheet.flatten(getByTestId('prop-card-segment-5').props.style)
        .backgroundColor,
    ).toBe(lightColors.trait);

    fireEvent.press(getByTestId('prop-card'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
