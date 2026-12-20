import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CreditsModule } from '../credits/credits.module';
import { AdmobSsvService } from './admob-ssv.service';
import {
  MongoWebhookLogRepository,
  WEBHOOK_LOG_REPOSITORY,
} from './webhook-log.repository';
import { WEBHOOK_LOG_MODEL, WebhookLogSchema } from './webhook-log.schema';
import { WebhooksController } from './webhooks.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WEBHOOK_LOG_MODEL, schema: WebhookLogSchema },
    ]),
    CreditsModule,
  ],
  controllers: [WebhooksController],
  providers: [
    {
      provide: WEBHOOK_LOG_REPOSITORY,
      useClass: MongoWebhookLogRepository,
    },
    AdmobSsvService,
  ],
})
export class WebhooksModule {}
