import { CreditLedgerEntry } from '../domain/credit-ledger-entry.entity';
import { CreditsBalance } from '../domain/credits-balance.entity';
import {
  AdRewardProgress,
  CreditsRepository,
} from '../domain/credits-repository.port';

/** In-memory test double — no real transaction semantics, just the port's contract. */
export class FakeCreditsRepository implements CreditsRepository {
  private balances = new Map<string, number>();
  public ledger: CreditLedgerEntry[] = [];
  private adRewardProgress = new Map<string, AdRewardProgress>();

  async withTransaction<T>(work: () => Promise<T>): Promise<T> {
    return work();
  }

  async getBalance(userId: string): Promise<CreditsBalance> {
    const amount = this.balances.get(userId) ?? 0;
    return CreditsBalance.restore(userId, amount);
  }

  async saveBalance(balance: CreditsBalance): Promise<void> {
    this.balances.set(balance.userId, balance.amount);
  }

  async appendLedgerEntry(entry: CreditLedgerEntry): Promise<void> {
    this.ledger.push(entry);
  }

  async hasLedgerReference(referenceId: string): Promise<boolean> {
    return this.ledger.some((entry) => entry.referenceId === referenceId);
  }

  async getAdRewardProgress(userId: string): Promise<AdRewardProgress> {
    return (
      this.adRewardProgress.get(userId) ?? {
        userId,
        progressCount: 0,
        lastRewardDate: null,
      }
    );
  }

  async saveAdRewardProgress(progress: AdRewardProgress): Promise<void> {
    this.adRewardProgress.set(progress.userId, progress);
  }
}
