import { formatPrice, formatPricePerM2, parseDigits } from './format';

describe('formatPrice', () => {
  it('appends € for a buy transaction', () => {
    expect(formatPrice(285000, 'buy')).toBe(
      `${(285000).toLocaleString('fr-FR')} €`,
    );
  });

  it('appends €/mois for a rent transaction', () => {
    expect(formatPrice(920, 'rent')).toBe(
      `${(920).toLocaleString('fr-FR')} €/mois`,
    );
  });
});

describe('formatPricePerM2', () => {
  it('rounds price divided by surface', () => {
    expect(formatPricePerM2(285000, 62)).toBe(4597);
  });

  it('returns 0 when surface is 0 to avoid dividing by zero', () => {
    expect(formatPricePerM2(285000, 0)).toBe(0);
  });
});

describe('parseDigits', () => {
  it('strips non-digit characters', () => {
    expect(parseDigits('285 000 €')).toBe(285000);
  });

  it('returns 0 for an empty or non-numeric string', () => {
    expect(parseDigits('')).toBe(0);
    expect(parseDigits('abc')).toBe(0);
  });
});
