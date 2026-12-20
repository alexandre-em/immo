import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export const WEBHOOK_LOG_MODEL = 'WebhookLog';

export type WebhookLogStatus = 'accepted' | 'rejected';

@Schema({
  collection: 'webhook_logs',
  timestamps: { createdAt: true, updatedAt: false },
})
export class WebhookLogRecord {
  @Prop({ required: true })
  provider!: string;

  @Prop({ required: true })
  rawPayload!: string;

  @Prop({ required: true })
  status!: WebhookLogStatus;

  @Prop()
  userId?: string;

  @Prop()
  transactionId?: string;

  @Prop()
  errorMessage?: string;

  @Prop({ required: true })
  receivedAt!: Date;
}

export type WebhookLogDocument = HydratedDocument<WebhookLogRecord>;
export const WebhookLogSchema = SchemaFactory.createForClass(WebhookLogRecord);
