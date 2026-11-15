import React from 'react';
import { render } from '@testing-library/react-native';

import {
  computePropertyMarkerX,
  formatRulerPrice,
  PriceRuler,
  SECTOR_ANCHOR_X,
} from './PriceRuler';

describe('PriceRuler', () => {
  it('formats price with space thousands separator and euro sign', () => {
    expect(formatRulerPrice(4597)).toBe('4 597 €');
    expect(formatRulerPrice(4250)).toBe('4 250 €');
  });

  it('places property marker at 228 when property is 4597 and sector is 4250', () => {
    expect(computePropertyMarkerX(4597, 4250)).toBe(228);
    expect(computePropertyMarkerX(3890, 4250)).toBeLessThan(SECTOR_ANCHOR_X);
  });

  it('renders accessibility label and both price markers', () => {
    const { getByTestId } = render(
      <PriceRuler
        testID="ruler"
        propertyPricePerSqm={4597}
        sectorPricePerSqm={4250}
      />,
    );

    const ruler = getByTestId('ruler');
    expect(ruler.props.accessibilityLabel).toBe(
      'Prix du bien 4597 euros du mètre carré face au secteur 4250',
    );
    expect(getByTestId('ruler-property-line')).toBeTruthy();
    expect(getByTestId('ruler-sector-line')).toBeTruthy();
  });
});
