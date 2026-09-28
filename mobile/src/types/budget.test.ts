import { getBudgetFit, getBudgetFor } from './budget';

describe('getBudgetFor', () => {
  it('reads the buy fields for a buy transaction', () => {
    expect(
      getBudgetFor({ idealBuy: 200000, maxBuy: 250000, idealRent: 900 }, 'buy'),
    ).toEqual({
      ideal: 200000,
      max: 250000,
    });
  });

  it('reads the rent fields for a rent transaction', () => {
    expect(getBudgetFor({ idealRent: 900, maxRent: 1100 }, 'rent')).toEqual({
      ideal: 900,
      max: 1100,
    });
  });
});

describe('getBudgetFit', () => {
  it('returns null when no max is set for that transaction type', () => {
    expect(getBudgetFit(250000, {}, 'buy')).toBeNull();
    expect(getBudgetFit(250000, { maxRent: 1000 }, 'buy')).toBeNull();
  });

  it('returns over_budget when price is strictly above max', () => {
    expect(getBudgetFit(250001, { maxBuy: 250000 }, 'buy')).toBe('over_budget');
  });

  it('returns within_budget when price equals max exactly (boundary)', () => {
    expect(getBudgetFit(250000, { maxBuy: 250000 }, 'buy')).toBe(
      'within_budget',
    );
  });

  it('returns under_budget when price is at or under the ideal', () => {
    expect(
      getBudgetFit(200000, { idealBuy: 200000, maxBuy: 250000 }, 'buy'),
    ).toBe('under_budget');
    expect(
      getBudgetFit(199999, { idealBuy: 200000, maxBuy: 250000 }, 'buy'),
    ).toBe('under_budget');
  });

  it('returns within_budget between ideal and max', () => {
    expect(
      getBudgetFit(220000, { idealBuy: 200000, maxBuy: 250000 }, 'buy'),
    ).toBe('within_budget');
  });

  it('returns within_budget when under max but no ideal is set', () => {
    expect(getBudgetFit(220000, { maxBuy: 250000 }, 'buy')).toBe(
      'within_budget',
    );
  });
});
