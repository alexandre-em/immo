import { Entity } from '../../../shared/entity';
import { Result } from '../../../shared/result';
import {
  InsufficientCreditsError,
  InvalidCreditAmountError,
} from './credits.errors';

export class CreditsBalance extends Entity<string> {
  private constructor(
    userId: string,
    public readonly amount: number,
  ) {
    super(userId);
  }

  static zero(userId: string): CreditsBalance {
    return new CreditsBalance(userId, 0);
  }

  static restore(userId: string, amount: number): CreditsBalance {
    return new CreditsBalance(userId, amount);
  }

  get userId(): string {
    return this.id;
  }

  grant(amount: number): Result<CreditsBalance, InvalidCreditAmountError> {
    if (amount <= 0) return Result.fail(new InvalidCreditAmountError(amount));
    return Result.ok(new CreditsBalance(this.userId, this.amount + amount));
  }

  debit(
    amount: number,
  ): Result<
    CreditsBalance,
    InvalidCreditAmountError | InsufficientCreditsError
  > {
    if (amount <= 0) return Result.fail(new InvalidCreditAmountError(amount));
    if (amount > this.amount) {
      return Result.fail(
        new InsufficientCreditsError(this.userId, this.amount, amount),
      );
    }
    return Result.ok(new CreditsBalance(this.userId, this.amount - amount));
  }
}
