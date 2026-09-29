import { Inject, Injectable } from '@nestjs/common';
import { EntitlementType } from '../domain/entitlement.entity';
import {
  ENTITLEMENTS_REPOSITORY,
  EntitlementsRepository,
} from '../domain/entitlements-repository.port';

@Injectable()
export class GetEntitlementsUseCase {
  constructor(
    @Inject(ENTITLEMENTS_REPOSITORY)
    private readonly repository: EntitlementsRepository,
  ) {}

  async execute(userId: string): Promise<EntitlementType[]> {
    return (await this.repository.getForUser(userId)).grantedTypes;
  }
}
