import { Module } from '@nestjs/common';
import { PropertiesModule } from '../properties/properties.module';
import { AccountController } from './account.controller';
import { DeleteAccountUseCase } from './delete-account.use-case';

@Module({
  imports: [PropertiesModule],
  controllers: [AccountController],
  providers: [DeleteAccountUseCase],
})
export class AccountModule {}
