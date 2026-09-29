import { computeScore } from './score';
import { Property } from '../types/property';
import { BudgetState } from '../types/budget';

function makeProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: 'p1',
    syncStatus: 'synced',
    address: '1 rue Test',
    kind: 'apartment',
    transaction: 'buy',
    price: 200000,
    surface: 50, // 4000 €/m², under the 4250 market average
    rooms: 2,
    status: 'to_visit',
    manualRank: 0,
    documents: [],
    amenities: [],
    photos: [],
    notes: '',
    tags: [],
    createdAt: 0,
    ...overrides,
  };
}

const noBudget: BudgetState = {};

describe('computeScore', () => {
  it('stays within the 0-100 range', () => {
    const score = computeScore(makeProperty(), noBudget);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it('scores a cheaper price-per-m² higher than a pricier one, all else equal', () => {
    const cheaper = computeScore(
      makeProperty({ price: 150000, surface: 50 }),
      noBudget,
    );
    const pricier = computeScore(
      makeProperty({ price: 400000, surface: 50 }),
      noBudget,
    );
    expect(cheaper).toBeGreaterThan(pricier);
  });

  it('scores a better DPE grade higher, all else equal', () => {
    const gradeA = computeScore(makeProperty({ dpe: 'A' }), noBudget);
    const gradeG = computeScore(makeProperty({ dpe: 'G' }), noBudget);
    expect(gradeA).toBeGreaterThan(gradeG);
  });

  it('penalizes a property priced over the user max budget', () => {
    const property = makeProperty({ price: 200000 });
    const withinBudget = computeScore(property, { maxBuy: 500000 });
    const overBudget = computeScore(property, { maxBuy: 100000 });
    expect(overBudget).toBeLessThan(withinBudget);
  });

  it('rewards a property priced at or under the ideal budget', () => {
    const property = makeProperty({ price: 200000 });
    const noIdeal = computeScore(property, { maxBuy: 500000 });
    const underIdeal = computeScore(property, {
      idealBuy: 250000,
      maxBuy: 500000,
    });
    expect(underIdeal).toBeGreaterThan(noIdeal);
  });
});
