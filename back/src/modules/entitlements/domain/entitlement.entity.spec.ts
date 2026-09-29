import { InvalidEntitlementTypeError } from './entitlements.errors';
import { UserEntitlements } from './entitlement.entity';

describe('UserEntitlements', () => {
  it('starts with no granted types for a new user', () => {
    const entitlements = UserEntitlements.empty('u1');
    expect(entitlements.grantedTypes).toEqual([]);
    expect(entitlements.has('ads_removed')).toBe(false);
  });

  it('grant adds the type', () => {
    const entitlements = UserEntitlements.empty('u1');
    const result = entitlements.grant('ads_removed');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.has('ads_removed')).toBe(true);
      expect(result.value.grantedTypes).toEqual(['ads_removed']);
    }
  });

  it('grant is idempotent — granting an already-granted type succeeds without duplicating it', () => {
    const first = UserEntitlements.empty('u1').grant('ads_removed');
    if (!first.ok) throw new Error('setup failed');
    const second = first.value.grant('ads_removed');

    expect(second.ok).toBe(true);
    if (second.ok) expect(second.value.grantedTypes).toEqual(['ads_removed']);
  });

  it('grant rejects an unknown type', () => {
    const entitlements = UserEntitlements.empty('u1');
    const result = entitlements.grant('not_a_real_type');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBeInstanceOf(InvalidEntitlementTypeError);
    }
  });

  it('restore rebuilds an instance with the given granted types', () => {
    const entitlements = UserEntitlements.restore('u1', ['ads_removed']);
    expect(entitlements.has('ads_removed')).toBe(true);
    expect(entitlements.grantedTypes).toEqual(['ads_removed']);
  });
});
