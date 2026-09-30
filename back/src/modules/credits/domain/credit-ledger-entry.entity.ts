import { Entity } from '../../../shared/entity';

export type CreditLedgerReason =
  'purchase' | 'ai_debit' | 'grant' | 'ad_reward';

interface CreditLedgerEntryProps {
  id: string;
  userId: string;
  /** Positive when credits are added, negative when debited. */
  amount: number;
  reason: CreditLedgerReason;
  referenceId?: string;
  createdAt: Date;
}

export class CreditLedgerEntry extends Entity<string> {
  private constructor(private readonly props: CreditLedgerEntryProps) {
    super(props.id);
  }

  static create(
    props: Omit<CreditLedgerEntryProps, 'createdAt'> & { createdAt?: Date },
  ): CreditLedgerEntry {
    return new CreditLedgerEntry({
      ...props,
      createdAt: props.createdAt ?? new Date(),
    });
  }

  get userId(): string {
    return this.props.userId;
  }

  get amount(): number {
    return this.props.amount;
  }

  get reason(): CreditLedgerReason {
    return this.props.reason;
  }

  get referenceId(): string | undefined {
    return this.props.referenceId;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
