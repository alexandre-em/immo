import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import {
  CreditLedgerEntry,
  CreditLedgerReason,
} from '../domain/credit-ledger-entry.entity';
import { InvalidCreditAmountError } from '../domain/credits.errors';
import {
  CREDITS_REPOSITORY,
  CreditsRepository,
} from '../domain/credits-repository.port';

export interface GrantCreditsInput {
  userId: string;
  amount: number;
  reason?: Extract<CreditLedgerReason, 'grant' | 'purchase' | 'ad_reward'>;
  referenceId?: string;
}

export interface GrantCreditsOutput {
  balance: number;
}

type GrantResult = Result<GrantCreditsOutput, InvalidCreditAmountError>;

/**
 * @Injectable is a lightweight DI hook, not a framework dependency: this use case
 * has no HTTP/Nest concept in it and only talks to the CreditsRepository port.
 */
@Injectable()
export class GrantCreditsUseCase {
  constructor(
    @Inject(CREDITS_REPOSITORY) private readonly repository: CreditsRepository,
  ) {}

  async execute(input: GrantCreditsInput): Promise<GrantResult> {
    return this.repository.withTransaction(async (): Promise<GrantResult> => {
      const current = await this.repository.getBalance(input.userId);
      if (input.referenceId) {
        const alreadyGranted = await this.repository.hasLedgerReference(
          input.referenceId,
        );
        if (alreadyGranted) {
          return { ok: true, value: { balance: current.amount } };
        }
      }
      const granted = current.grant(input.amount);
      if (!granted.ok) return granted;

      await this.repository.saveBalance(granted.value);
      await this.repository.appendLedgerEntry(
        CreditLedgerEntry.create({
          id: randomUUID(),
          userId: input.userId,
          amount: input.amount,
          reason: input.reason ?? 'grant',
          referenceId: input.referenceId,
        }),
      );

      return Result.ok({ balance: granted.value.amount });
    });
  }
}
