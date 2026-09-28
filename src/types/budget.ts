import { TransactionType } from './property';

export interface BudgetState {
  idealBuy?: number;
  maxBuy?: number;
  idealRent?: number;
  maxRent?: number;
}

export type BudgetFit = 'under_budget' | 'within_budget' | 'over_budget' | null;

export function getBudgetFor(
  budget: BudgetState,
  transaction: TransactionType,
): { ideal?: number; max?: number } {
  return transaction === 'buy'
    ? { ideal: budget.idealBuy, max: budget.maxBuy }
    : { ideal: budget.idealRent, max: budget.maxRent };
}

/**
 * good = at or under the ideal target, warn = between ideal and max,
 * critical = over max. Returns null when no max is set for that
 * transaction type (nothing to compare against).
 */
export function getBudgetFit(
  price: number,
  budget: BudgetState,
  transaction: TransactionType,
): BudgetFit {
  const { ideal, max } = getBudgetFor(budget, transaction);
  if (max == null) return null;
  if (price > max) return 'over_budget';
  if (ideal != null && price <= ideal) return 'under_budget';
  return 'within_budget';
}
