import { FakeCreditsRepository } from './fake-credits.repository';
import { GetBalanceUseCase } from './get-balance.use-case';
import { GrantCreditsUseCase } from './grant-credits.use-case';

describe('GetBalanceUseCase', () => {
  it('returns 0 for a user with no history', async () => {
    const repo = new FakeCreditsRepository();
    const balance = await new GetBalanceUseCase(repo).execute('u1');
    expect(balance).toBe(0);
  });

  it('returns the current balance after a grant', async () => {
    const repo = new FakeCreditsRepository();
    await new GrantCreditsUseCase(repo).execute({ userId: 'u1', amount: 25 });
    const balance = await new GetBalanceUseCase(repo).execute('u1');
    expect(balance).toBe(25);
  });
});
