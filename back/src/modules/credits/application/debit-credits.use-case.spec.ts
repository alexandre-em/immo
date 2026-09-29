import { FakeCreditsRepository } from './fake-credits.repository';
import { DebitCreditsUseCase } from './debit-credits.use-case';
import { GrantCreditsUseCase } from './grant-credits.use-case';

describe('DebitCreditsUseCase', () => {
  it('decreases the balance and appends a negative ledger entry when funds are sufficient', async () => {
    const repo = new FakeCreditsRepository();
    await new GrantCreditsUseCase(repo).execute({ userId: 'u1', amount: 10 });

    const result = await new DebitCreditsUseCase(repo).execute({
      userId: 'u1',
      amount: 4,
      referenceId: 'ai-call-1',
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.balance).toBe(6);
    expect((await repo.getBalance('u1')).amount).toBe(6);
    expect(repo.ledger).toHaveLength(2);
    expect(repo.ledger[1].reason).toBe('ai_debit');
    expect(repo.ledger[1].amount).toBe(-4);
  });

  it('fails cleanly and writes NO ledger entry when funds are insufficient', async () => {
    const repo = new FakeCreditsRepository();
    await new GrantCreditsUseCase(repo).execute({ userId: 'u1', amount: 3 });

    const result = await new DebitCreditsUseCase(repo).execute({
      userId: 'u1',
      amount: 4,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('INSUFFICIENT_CREDITS');
    expect((await repo.getBalance('u1')).amount).toBe(3);
    expect(repo.ledger).toHaveLength(1); // only the initial grant, no debit entry
  });

  it('fails cleanly for a non-positive amount', async () => {
    const repo = new FakeCreditsRepository();
    const result = await new DebitCreditsUseCase(repo).execute({
      userId: 'u1',
      amount: 0,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('INVALID_CREDIT_AMOUNT');
  });
});
