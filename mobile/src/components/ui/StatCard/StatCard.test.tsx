import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import { lightColors, radius } from '../../../theme/tokens';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('renders value and label with default ardoise color and list border radius', () => {
    const { getByTestId } = render(
      <StatCard testID="stat-sqm" value="4 597 €" label="Prix au m²" />,
    );

    expect(getByTestId('stat-sqm-value').props.children).toBe('4 597 €');
    expect(getByTestId('stat-sqm-label').props.children).toBe('Prix au m²');

    const cardStyle = StyleSheet.flatten(getByTestId('stat-sqm').props.style);
    expect(cardStyle.borderRadius).toBe(radius.list);
    expect(cardStyle.backgroundColor).toBe(lightColors.papier);

    const valueStyle = StyleSheet.flatten(
      getByTestId('stat-sqm-value').props.style,
    );
    expect(valueStyle.color).toBe(lightColors.ardoise);
  });

  it('applies brique color when tone is danger', () => {
    const { getByTestId } = render(
      <StatCard
        testID="stat-gap"
        value="+8 %"
        label="Écart avec le secteur"
        tone="danger"
      />,
    );

    const valueStyle = StyleSheet.flatten(
      getByTestId('stat-gap-value').props.style,
    );
    expect(valueStyle.color).toBe(lightColors.brique);
  });
});
