import { FakeCreditsRepository } from './fake-credits.repository';
import { GrantCreditsUseCase } from './grant-credits.use-case';

describe('GrantCreditsUseCase', () => {
  it('increases the balance and appends a ledger entry', async () => {
    const repo = new FakeCreditsRepository();
    const useCase = new GrantCreditsUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      amount: 10,
      referenceId: 'purchase-1',
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.balance).toBe(10);
    expect((await repo.getBalance('u1')).amount).toBe(10);
    expect(repo.ledger).toHaveLength(1);
    expect(repo.ledger[0].reason).toBe('grant');
    expect(repo.ledger[0].amount).toBe(10);
    expect(repo.ledger[0].referenceId).toBe('purchase-1');
  });

  it('defaults the ledger reason to "grant" but accepts "purchase"', async () => {
    const repo = new FakeCreditsRepository();
    const useCase = new GrantCreditsUseCase(repo);

    await useCase.execute({ userId: 'u1', amount: 30, reason: 'purchase' });

    expect(repo.ledger[0].reason).toBe('purchase');
  });

  it('fails cleanly and writes nothing for a non-positive amount', async () => {
    const repo = new FakeCreditsRepository();
    const useCase = new GrantCreditsUseCase(repo);

    const result = await useCase.execute({ userId: 'u1', amount: 0 });

    expect(result.ok).toBe(false);
    expect((await repo.getBalance('u1')).amount).toBe(0);
    expect(repo.ledger).toHaveLength(0);
  });
});
