import { Document, Schema } from 'mongoose';
import { EntitlementType } from '../domain/entitlement.entity';

export const USER_ENTITLEMENTS_MODEL = 'UserEntitlements';

export interface UserEntitlementsDocument extends Document<string> {
  types: EntitlementType[];
}

export const UserEntitlementsSchema = new Schema<UserEntitlementsDocument>(
  {
    _id: { type: String, required: true },
    types: { type: [String], required: true, default: [] },
  },
  { collection: 'user_entitlements', versionKey: false },
);
