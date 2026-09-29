import { Entity } from '../../../shared/entity';
import { Result } from '../../../shared/result';
import { InvalidEntitlementTypeError } from './entitlements.errors';

/**
 * Closed set of non-consumable entitlement types. Extend this array when a new
 * one-time purchase (beyond ads-removal) needs the same "own it forever" tracking
 * that a spendable credits balance doesn't fit.
 */
export const ENTITLEMENT_TYPES = ['ads_removed'] as const;
export type EntitlementType = (typeof ENTITLEMENT_TYPES)[number];

export function isEntitlementType(value: string): value is EntitlementType {
  return (ENTITLEMENT_TYPES as readonly string[]).includes(value);
}

export class UserEntitlements extends Entity<string> {
  private constructor(
    userId: string,
    private readonly types: ReadonlySet<EntitlementType>,
  ) {
    super(userId);
  }

  static empty(userId: string): UserEntitlements {
    return new UserEntitlements(userId, new Set());
  }

  static restore(userId: string, types: EntitlementType[]): UserEntitlements {
    return new UserEntitlements(userId, new Set(types));
  }

  get userId(): string {
    return this.id;
  }

  get grantedTypes(): EntitlementType[] {
    return [...this.types];
  }

  has(type: EntitlementType): boolean {
    return this.types.has(type);
  }

  /**
   * Idempotent: granting an already-granted type succeeds and returns an
   * equivalent instance rather than failing — a retried purchase-grant call
   * must never error just because it already went through once.
   */
  grant(type: string): Result<UserEntitlements, InvalidEntitlementTypeError> {
    if (!isEntitlementType(type)) {
      return Result.fail(new InvalidEntitlementTypeError(type));
    }
    if (this.types.has(type)) return Result.ok(this);
    return Result.ok(
      new UserEntitlements(this.userId, new Set([...this.types, type])),
    );
  }
}
