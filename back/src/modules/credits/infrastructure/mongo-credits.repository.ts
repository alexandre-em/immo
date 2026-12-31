import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { ClientSession, Connection, Model } from 'mongoose';
import { CreditLedgerEntry } from '../domain/credit-ledger-entry.entity';
import { CreditsBalance } from '../domain/credits-balance.entity';
import {
  AdRewardProgress,
  CreditsRepository,
} from '../domain/credits-repository.port';
import {
  AD_REWARD_PROGRESS_MODEL,
  AdRewardProgressDocument,
  CREDITS_BALANCE_MODEL,
  CREDITS_LEDGER_MODEL,
  CreditLedgerEntryDocument,
  CreditsBalanceDocument,
} from './credits.schemas';

/**
 * Carries the active Mongo session across the async call stack of a `withTransaction`
 * callback, so nested repository calls (and nested use-case calls) automatically join
 * the same transaction without threading a session parameter through every signature.
 */
const sessionStorage = new AsyncLocalStorage<ClientSession>();

@Injectable()
export class MongoCreditsRepository implements CreditsRepository {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @InjectModel(CREDITS_BALANCE_MODEL)
    private readonly balanceModel: Model<CreditsBalanceDocument>,
    @InjectModel(CREDITS_LEDGER_MODEL)
    private readonly ledgerModel: Model<CreditLedgerEntryDocument>,
    @InjectModel(AD_REWARD_PROGRESS_MODEL)
    private readonly adRewardProgressModel: Model<AdRewardProgressDocument>,
  ) {}

  async withTransaction<T>(work: () => Promise<T>): Promise<T> {
    const existing = sessionStorage.getStore();
    if (existing) {
      // Already inside a transaction (e.g. a use case calling another) — reuse it.
      return work();
    }

    const session = await this.connection.startSession();
    try {
      let result!: T;
      await session.withTransaction(async () => {
        result = await sessionStorage.run(session, work);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }

  async getBalance(userId: string): Promise<CreditsBalance> {
    const doc = await this.balanceModel
      .findById(userId)
      .session(sessionStorage.getStore() ?? null);
    return doc
      ? CreditsBalance.restore(userId, doc.amount)
      : CreditsBalance.zero(userId);
  }

  async saveBalance(balance: CreditsBalance): Promise<void> {
    await this.balanceModel.findByIdAndUpdate(
      balance.userId,
      { amount: balance.amount },
      { upsert: true, session: sessionStorage.getStore() ?? null },
    );
  }

  async appendLedgerEntry(entry: CreditLedgerEntry): Promise<void> {
    await this.ledgerModel.create(
      [
        {
          entryId: entry.id,
          userId: entry.userId,
          amount: entry.amount,
          reason: entry.reason,
          referenceId: entry.referenceId,
          createdAt: entry.createdAt,
        },
      ],
      { session: sessionStorage.getStore() ?? undefined },
    );
  }
  async hasLedgerReference(referenceId: string): Promise<boolean> {
    const session = sessionStorage.getStore();
    const exists = await this.ledgerModel
      .exists({ referenceId })
      .session(session ?? null);
    return Boolean(exists);
  }

  async getAdRewardProgress(userId: string): Promise<AdRewardProgress> {
    const doc = await this.adRewardProgressModel
      .findById(userId)
      .session(sessionStorage.getStore() ?? null);
    return {
      userId,
      progressCount: doc?.progressCount ?? 0,
      lastRewardDate: doc?.lastRewardDate ?? null,
    };
  }

  async saveAdRewardProgress(progress: AdRewardProgress): Promise<void> {
    await this.adRewardProgressModel.findByIdAndUpdate(
      progress.userId,
      {
        progressCount: progress.progressCount,
        lastRewardDate: progress.lastRewardDate,
      },
      { upsert: true, session: sessionStorage.getStore() ?? null },
    );
  }
}
