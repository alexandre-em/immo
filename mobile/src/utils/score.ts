import { Property } from '../types/property';
import { BudgetState, getBudgetFit } from '../types/budget';

// Placeholder market average, per transaction type, in €/m² or €/m²/month.
// v1.1: replace with a real comparable-listings lookup.
const MARKET_AVG_PRICE_PER_M2 = { buy: 4250, rent: 21 };

const DPE_SCORE: Record<string, number> = {
  A: 100,
  B: 88,
  C: 72,
  D: 55,
  E: 38,
  F: 20,
  G: 5,
};

/**
 * Simple 0-100 placeholder score: price-per-m² vs a hardcoded market
 * average (60%), DPE grade (25%), then a hard penalty when the property
 * is over the user's max budget for its transaction type (15%, or the
 * full weight redistributed as a penalty when over budget).
 */
export function computeScore(property: Property, budget: BudgetState): number {
  const pricePerM2 =
    property.surface > 0 ? property.price / property.surface : 0;
  const marketAvg = MARKET_AVG_PRICE_PER_M2[property.transaction];
  const priceRatio = marketAvg > 0 ? pricePerM2 / marketAvg : 1;
  // 1.0 ratio -> 70pts, 0.8 ratio (20% under market) -> 100pts, 1.3 ratio -> ~30pts
  const priceScore = clamp(100 - (priceRatio - 0.7) * 140, 0, 100);

  const dpeScore = property.dpe ? DPE_SCORE[property.dpe] ?? 50 : 50;

  let score = priceScore * 0.6 + dpeScore * 0.25;

  const fit = getBudgetFit(property.price, budget, property.transaction);
  if (fit === 'over_budget') {
    score = score * 0.6; // visibly worse when over the user's max
  } else if (fit === 'under_budget') {
    score = Math.min(100, score + 15); // best case: at or under the user's own ideal
  } else {
    score += 8; // within_budget or no budget set — a smaller, neutral bonus
  }

  return Math.round(clamp(score, 0, 100));
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
