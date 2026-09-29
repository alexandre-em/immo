import { DomainError } from '../../../shared/domain-error';

export class InsufficientCreditsError extends DomainError {
  readonly code = 'INSUFFICIENT_CREDITS';

  constructor(
    public readonly userId: string,
    public readonly balance: number,
    public readonly requested: number,
  ) {
    super(`User ${userId} has ${balance} credits, requested ${requested}`);
  }
}

export class InvalidCreditAmountError extends DomainError {
  readonly code = 'INVALID_CREDIT_AMOUNT';

  constructor(public readonly amount: number) {
    super(`Credit amount must be positive, got ${amount}`);
  }
}
