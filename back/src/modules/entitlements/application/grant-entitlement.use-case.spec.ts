import { FakeEntitlementsRepository } from './fake-entitlements.repository';
import { GrantEntitlementUseCase } from './grant-entitlement.use-case';

describe('GrantEntitlementUseCase', () => {
  it('grants the type and returns it in the output', async () => {
    const repo = new FakeEntitlementsRepository();
    const useCase = new GrantEntitlementUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      type: 'ads_removed',
    });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.grantedTypes).toEqual(['ads_removed']);
    expect((await repo.getForUser('u1')).has('ads_removed')).toBe(true);
  });

  it('is idempotent — granting the same type twice succeeds both times', async () => {
    const repo = new FakeEntitlementsRepository();
    const useCase = new GrantEntitlementUseCase(repo);

    const first = await useCase.execute({ userId: 'u1', type: 'ads_removed' });
    const second = await useCase.execute({
      userId: 'u1',
      type: 'ads_removed',
    });

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    expect((await repo.getForUser('u1')).grantedTypes).toEqual(['ads_removed']);
  });

  it('fails cleanly and writes nothing for an unknown type', async () => {
    const repo = new FakeEntitlementsRepository();
    const useCase = new GrantEntitlementUseCase(repo);

    const result = await useCase.execute({ userId: 'u1', type: 'bogus' });

    expect(result.ok).toBe(false);
    expect((await repo.getForUser('u1')).grantedTypes).toEqual([]);
  });
});
