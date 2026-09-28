export interface BudgetState {
  idealAchat?: number;
  maxAchat?: number;
  idealLocation?: number;
  maxLocation?: number;
}

export type BudgetFit = 'sous_budget' | 'dans_budget' | 'au_dessus' | null;

export function getBudgetFor(
  budget: BudgetState,
  transaction: 'achat' | 'location',
): {ideal?: number; max?: number} {
  return transaction === 'achat'
    ? {ideal: budget.idealAchat, max: budget.maxAchat}
    : {ideal: budget.idealLocation, max: budget.maxLocation};
}

/**
 * good = at or under the ideal target, warn = between ideal and max,
 * critical = over max. Returns null when no max is set for that
 * transaction type (nothing to compare against).
 */
export function getBudgetFit(
  price: number,
  budget: BudgetState,
  transaction: 'achat' | 'location',
): BudgetFit {
  const {ideal, max} = getBudgetFor(budget, transaction);
  if (max == null) return null;
  if (price > max) return 'au_dessus';
  if (ideal != null && price <= ideal) return 'sous_budget';
  return 'dans_budget';
}
