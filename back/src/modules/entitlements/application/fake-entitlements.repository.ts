import { UserEntitlements } from '../domain/entitlement.entity';
import { EntitlementsRepository } from '../domain/entitlements-repository.port';

/** In-memory test double — no real concurrency semantics, just the port's contract. */
export class FakeEntitlementsRepository implements EntitlementsRepository {
  private byUser = new Map<string, UserEntitlements>();

  async getForUser(userId: string): Promise<UserEntitlements> {
    return this.byUser.get(userId) ?? UserEntitlements.empty(userId);
  }

  async save(entitlements: UserEntitlements): Promise<void> {
    this.byUser.set(entitlements.userId, entitlements);
  }
}
