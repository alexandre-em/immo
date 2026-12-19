import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GetEntitlementsUseCase } from './application/get-entitlements.use-case';
import { GrantEntitlementUseCase } from './application/grant-entitlement.use-case';
import { ENTITLEMENTS_REPOSITORY } from './domain/entitlements-repository.port';
import {
  USER_ENTITLEMENTS_MODEL,
  UserEntitlementsSchema,
} from './infrastructure/entitlements.schemas';
import { MongoEntitlementsRepository } from './infrastructure/mongo-entitlements.repository';
import { EntitlementsController } from './interface/entitlements.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: USER_ENTITLEMENTS_MODEL, schema: UserEntitlementsSchema },
    ]),
  ],
  controllers: [EntitlementsController],
  providers: [
    { provide: ENTITLEMENTS_REPOSITORY, useClass: MongoEntitlementsRepository },
    GrantEntitlementUseCase,
    GetEntitlementsUseCase,
  ],
  exports: [GrantEntitlementUseCase],
})
export class EntitlementsModule {}
