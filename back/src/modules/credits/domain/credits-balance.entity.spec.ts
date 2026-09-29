import { CreditsBalance } from './credits-balance.entity';
import {
  InsufficientCreditsError,
  InvalidCreditAmountError,
} from './credits.errors';

describe('CreditsBalance', () => {
  it('starts at zero for a new user', () => {
    const balance = CreditsBalance.zero('u1');
    expect(balance.amount).toBe(0);
  });

  it('grant increases the balance', () => {
    const balance = CreditsBalance.zero('u1');
    const result = balance.grant(10);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.amount).toBe(10);
  });

  it('grant rejects a non-positive amount', () => {
    const balance = CreditsBalance.zero('u1');
    const result = balance.grant(0);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toBeInstanceOf(InvalidCreditAmountError);
  });

  it('debit decreases the balance when funds are sufficient', () => {
    const balance = CreditsBalance.restore('u1', 10);
    const result = balance.debit(4);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.amount).toBe(6);
  });

  it('debit fails with InsufficientCreditsError when funds are insufficient', () => {
    const balance = CreditsBalance.restore('u1', 3);
    const result = balance.debit(4);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toBeInstanceOf(InsufficientCreditsError);
  });

  it('debit rejects a non-positive amount', () => {
    const balance = CreditsBalance.restore('u1', 10);
    const result = balance.debit(-1);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toBeInstanceOf(InvalidCreditAmountError);
  });
});
