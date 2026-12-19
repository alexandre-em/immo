import { Module } from '@nestjs/common';
import { CreditsModule } from '../credits/credits.module';
import { AdmobSsvService } from './admob-ssv.service';
import { WebhooksController } from './webhooks.controller';

@Module({
  imports: [CreditsModule],
  controllers: [WebhooksController],
  providers: [AdmobSsvService],
})
export class WebhooksModule {}
