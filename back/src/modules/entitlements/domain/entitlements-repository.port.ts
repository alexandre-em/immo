import { UserEntitlements } from './entitlement.entity';

/** DI token — bound to the Mongo adapter in infrastructure, consumed as this interface everywhere else. */
export const ENTITLEMENTS_REPOSITORY = Symbol('ENTITLEMENTS_REPOSITORY');

export interface EntitlementsRepository {
  getForUser(userId: string): Promise<UserEntitlements>;

  /**
   * Persists every type currently on `entitlements`. Entitlements only ever
   * get added, never removed, so the Mongo adapter can implement this as an
   * atomic `$addToSet` — safe under concurrent grants even from a stale read,
   * no transaction required (unlike the credits ledger, which needs one).
   */
  save(entitlements: UserEntitlements): Promise<void>;
}
