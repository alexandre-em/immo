import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import { CreditLedgerEntry } from '../domain/credit-ledger-entry.entity';
import {
  InsufficientCreditsError,
  InvalidCreditAmountError,
} from '../domain/credits.errors';
import {
  CREDITS_REPOSITORY,
  CreditsRepository,
} from '../domain/credits-repository.port';

export interface DebitCreditsInput {
  userId: string;
  amount: number;
  referenceId?: string;
}

export interface DebitCreditsOutput {
  balance: number;
}

type DebitResult = Result<
  DebitCreditsOutput,
  InvalidCreditAmountError | InsufficientCreditsError
>;

/** The only debit reason today is an AI call; add more `CreditLedgerReason` values as they appear. */
@Injectable()
export class DebitCreditsUseCase {
  constructor(
    @Inject(CREDITS_REPOSITORY) private readonly repository: CreditsRepository,
  ) {}

  async execute(input: DebitCreditsInput): Promise<DebitResult> {
    return this.repository.withTransaction(async (): Promise<DebitResult> => {
      const current = await this.repository.getBalance(input.userId);
      const debited = current.debit(input.amount);
      if (!debited.ok) return debited;

      await this.repository.saveBalance(debited.value);
      await this.repository.appendLedgerEntry(
        CreditLedgerEntry.create({
          id: randomUUID(),
          userId: input.userId,
          amount: -input.amount,
          reason: 'ai_debit',
          referenceId: input.referenceId,
        }),
      );

      return Result.ok({ balance: debited.value.amount });
    });
  }
}
