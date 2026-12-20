import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WEBHOOK_LOG_MODEL,
  WebhookLogDocument,
  type WebhookLogStatus,
} from './webhook-log.schema';

export interface WebhookLogEntry {
  provider: string;
  rawPayload: string;
  status: WebhookLogStatus;
  userId?: string;
  transactionId?: string;
  errorMessage?: string;
  receivedAt?: Date;
}

export const WEBHOOK_LOG_REPOSITORY = Symbol('WEBHOOK_LOG_REPOSITORY');

export interface WebhookLogRepository {
  record(entry: WebhookLogEntry): Promise<void>;
}

@Injectable()
export class MongoWebhookLogRepository implements WebhookLogRepository {
  constructor(
    @InjectModel(WEBHOOK_LOG_MODEL)
    private readonly model: Model<WebhookLogDocument>,
  ) {}

  async record(entry: WebhookLogEntry): Promise<void> {
    await this.model.create({
      provider: entry.provider,
      rawPayload: entry.rawPayload,
      status: entry.status,
      userId: entry.userId,
      transactionId: entry.transactionId,
      errorMessage: entry.errorMessage,
      receivedAt: entry.receivedAt ?? new Date(),
    });
  }
}

export class FakeWebhookLogRepository implements WebhookLogRepository {
  public entries: WebhookLogEntry[] = [];

  async record(entry: WebhookLogEntry): Promise<void> {
    this.entries.push({
      ...entry,
      receivedAt: entry.receivedAt ?? new Date(),
    });
  }
}
