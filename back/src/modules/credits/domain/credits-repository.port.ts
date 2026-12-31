import { CreditsBalance } from './credits-balance.entity';
import { CreditLedgerEntry } from './credit-ledger-entry.entity';

/** DI token — bound to the Mongo adapter in infrastructure, consumed as this interface everywhere else. */
export const CREDITS_REPOSITORY = Symbol('CREDITS_REPOSITORY');

export interface AdRewardProgress {
  userId: string;
  progressCount: number;
  lastRewardDate: string | null;
}

export interface CreditsRepository {
  /**
   * Runs `work` inside one Mongo transaction: every getBalance/saveBalance/appendLedgerEntry
   * call made inside `work` participates in it and is rolled back together if `work` throws.
   * Use cases validate before writing, so a failed Result naturally means no writes happened.
   */
  withTransaction<T>(work: () => Promise<T>): Promise<T>;

  getBalance(userId: string): Promise<CreditsBalance>;

  saveBalance(balance: CreditsBalance): Promise<void>;

  appendLedgerEntry(entry: CreditLedgerEntry): Promise<void>;

  hasLedgerReference(referenceId: string): Promise<boolean>;

  getAdRewardProgress(userId: string): Promise<AdRewardProgress>;

  saveAdRewardProgress(progress: AdRewardProgress): Promise<void>;
}
