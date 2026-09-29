import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  EntitlementType,
  UserEntitlements,
} from '../domain/entitlement.entity';
import { EntitlementsRepository } from '../domain/entitlements-repository.port';
import {
  USER_ENTITLEMENTS_MODEL,
  UserEntitlementsDocument,
} from './entitlements.schemas';

@Injectable()
export class MongoEntitlementsRepository implements EntitlementsRepository {
  constructor(
    @InjectModel(USER_ENTITLEMENTS_MODEL)
    private readonly model: Model<UserEntitlementsDocument>,
  ) {}

  async getForUser(userId: string): Promise<UserEntitlements> {
    const doc = await this.model.findById(userId);
    return doc
      ? UserEntitlements.restore(userId, doc.types as EntitlementType[])
      : UserEntitlements.empty(userId);
  }

  async save(entitlements: UserEntitlements): Promise<void> {
    const types = entitlements.grantedTypes;
    if (types.length === 0) return;
    await this.model.updateOne(
      { _id: entitlements.userId },
      { $addToSet: { types: { $each: types } } },
      { upsert: true },
    );
  }
}
