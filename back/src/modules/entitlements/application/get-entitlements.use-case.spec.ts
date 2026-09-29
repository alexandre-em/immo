import { FakeEntitlementsRepository } from './fake-entitlements.repository';
import { GetEntitlementsUseCase } from './get-entitlements.use-case';
import { GrantEntitlementUseCase } from './grant-entitlement.use-case';

describe('GetEntitlementsUseCase', () => {
  it('returns an empty list for a user with no grants', async () => {
    const repo = new FakeEntitlementsRepository();
    const useCase = new GetEntitlementsUseCase(repo);

    expect(await useCase.execute('u1')).toEqual([]);
  });

  it('returns the granted types for a user', async () => {
    const repo = new FakeEntitlementsRepository();
    await new GrantEntitlementUseCase(repo).execute({
      userId: 'u1',
      type: 'ads_removed',
    });

    const result = await new GetEntitlementsUseCase(repo).execute('u1');

    expect(result).toEqual(['ads_removed']);
  });
});
