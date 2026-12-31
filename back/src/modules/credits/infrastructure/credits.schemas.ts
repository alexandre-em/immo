import { Document, Schema } from 'mongoose';
import { CreditLedgerReason } from '../domain/credit-ledger-entry.entity';

export const CREDITS_BALANCE_MODEL = 'CreditsBalance';
export const CREDITS_LEDGER_MODEL = 'CreditLedgerEntry';
export const AD_REWARD_PROGRESS_MODEL = 'AdRewardProgress';

export interface CreditsBalanceDocument extends Document<string> {
  amount: number;
}

export const CreditsBalanceSchema = new Schema<CreditsBalanceDocument>(
  {
    _id: { type: String, required: true },
    amount: { type: Number, required: true, default: 0, min: 0 },
  },
  { collection: 'credit_balances', versionKey: false },
);

export interface CreditLedgerEntryDocument extends Document {
  entryId: string;
  userId: string;
  amount: number;
  reason: CreditLedgerReason;
  referenceId?: string;
  createdAt: Date;
}

export const CreditLedgerEntrySchema = new Schema<CreditLedgerEntryDocument>(
  {
    entryId: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    reason: {
      type: String,
      required: true,
      enum: ['purchase', 'ai_debit', 'grant', 'ad_reward'],
    },
    referenceId: { type: String },
    createdAt: { type: Date, required: true },
  },
  { collection: 'credit_ledger_entries', versionKey: false },
);

export interface AdRewardProgressDocument extends Document<string> {
  progressCount: number;
  lastRewardDate: string | null;
}

export const AdRewardProgressSchema = new Schema<AdRewardProgressDocument>(
  {
    _id: { type: String, required: true },
    progressCount: { type: Number, required: true, default: 0, min: 0 },
    lastRewardDate: { type: String, default: null },
  },
  { collection: 'ad_reward_progress', versionKey: false },
);
