import React from 'react';
import { render } from '@testing-library/react-native';
import { KeyRankBadge, getRankBadgeColors } from './KeyRankBadge';
import { lightColors } from '../../../theme/tokens';

describe('KeyRankBadge', () => {
  it('renders rank number and accessibility label', () => {
    const { getByText, getByLabelText } = render(
      <KeyRankBadge rank={1} testID="rank-1" />,
    );
    expect(getByText('1')).toBeTruthy();
    expect(getByLabelText('Rang numéro 1')).toBeTruthy();
  });

  it('renders gold (1), silver (2), bronze (3), and primary (4+) colors correctly', () => {
    const { getByText } = render(
      <>
        <KeyRankBadge rank={1} />
        <KeyRankBadge rank={2} />
        <KeyRankBadge rank={3} />
        <KeyRankBadge rank={4} />
      </>,
    );
    expect(getByText('1')).toBeTruthy();
    expect(getByText('2')).toBeTruthy();
    expect(getByText('3')).toBeTruthy();
    expect(getByText('4')).toBeTruthy();

    const rank1 = getRankBadgeColors(1, lightColors);
    const rank2 = getRankBadgeColors(2, lightColors);
    const rank3 = getRankBadgeColors(3, lightColors);
    const rank4 = getRankBadgeColors(4, lightColors);

    // Rang 1: Or
    expect(rank1.bg).toBe(lightColors.safran);
    expect(rank1.text).toBe(lightColors.onSafran);

    // Rang 2: Argent
    expect(rank2.bg).toBe('#CCD3CC');
    expect(rank2.text).toBe(lightColors.ardoise);

    // Rang 3: Bronze
    expect(rank3.bg).toBe('#D99B6A');
    expect(rank3.text).toBe(lightColors.ardoise);

    // Rangs 4+: Primary (Vert Persienne)
    expect(rank4.bg).toBe(lightColors.persienne);
    expect(rank4.text).toBe(lightColors.onPersienne);
  });
});
