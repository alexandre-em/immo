import { Inject, Injectable } from '@nestjs/common';
import { Result } from '../../../shared/result';
import { EntitlementType } from '../domain/entitlement.entity';
import { InvalidEntitlementTypeError } from '../domain/entitlements.errors';
import {
  ENTITLEMENTS_REPOSITORY,
  EntitlementsRepository,
} from '../domain/entitlements-repository.port';

export interface GrantEntitlementInput {
  userId: string;
  type: string;
}

export interface GrantEntitlementOutput {
  grantedTypes: EntitlementType[];
}

type GrantResult = Result<GrantEntitlementOutput, InvalidEntitlementTypeError>;

/**
 * @Injectable is a lightweight DI hook, not a framework dependency: this use case
 * has no HTTP/Nest concept in it and only talks to the EntitlementsRepository port.
 */
@Injectable()
export class GrantEntitlementUseCase {
  constructor(
    @Inject(ENTITLEMENTS_REPOSITORY)
    private readonly repository: EntitlementsRepository,
  ) {}

  async execute(input: GrantEntitlementInput): Promise<GrantResult> {
    const current = await this.repository.getForUser(input.userId);
    const granted = current.grant(input.type);
    if (!granted.ok) return granted;

    await this.repository.save(granted.value);
    return Result.ok({ grantedTypes: granted.value.grantedTypes });
  }
}
