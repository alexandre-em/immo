import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DebitCreditsUseCase } from './application/debit-credits.use-case';
import { GetBalanceUseCase } from './application/get-balance.use-case';
import { GrantCreditsUseCase } from './application/grant-credits.use-case';
import { CREDITS_REPOSITORY } from './domain/credits-repository.port';
import {
  CREDITS_BALANCE_MODEL,
  CREDITS_LEDGER_MODEL,
  CreditLedgerEntrySchema,
  CreditsBalanceSchema,
} from './infrastructure/credits.schemas';
import { MongoCreditsRepository } from './infrastructure/mongo-credits.repository';
import { CreditsController } from './interface/credits.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CREDITS_BALANCE_MODEL, schema: CreditsBalanceSchema },
      { name: CREDITS_LEDGER_MODEL, schema: CreditLedgerEntrySchema },
    ]),
  ],
  controllers: [CreditsController],
  providers: [
    { provide: CREDITS_REPOSITORY, useClass: MongoCreditsRepository },
    GrantCreditsUseCase,
    DebitCreditsUseCase,
    GetBalanceUseCase,
  ],
  exports: [GrantCreditsUseCase],
})
export class CreditsModule {}
