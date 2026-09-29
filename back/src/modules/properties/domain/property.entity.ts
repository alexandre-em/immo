import { Entity } from '../../../shared/entity';
import { Result } from '../../../shared/result';
import { InvalidPropertyFieldError } from './properties.errors';

export type PropertyKind = 'apartment' | 'house';
export type TransactionType = 'buy' | 'rent';
export type PropertyStatus =
  'to_visit' | 'visited' | 'negotiating' | 'abandoned';
export type DpeGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export type DocumentCategory = 'condo' | 'tax' | 'energy';
export type DocumentStatus = 'received' | 'requested' | 'missing';

export interface DocumentItem {
  id: string;
  category: DocumentCategory;
  label: string;
  status: DocumentStatus;
  /** Only set once a file has actually been uploaded for this checklist item. */
  fileKey?: string;
  fileUrl?: string;
}

export type AmenityType = 'shop' | 'school' | 'townhall' | 'gym' | 'transit';

export interface Amenity {
  type: AmenityType;
  label: string;
  walkMinutes: number;
}

export type TagSentiment = 'positive' | 'negative';

export interface Tag {
  id: string;
  label: string;
  sentiment: TagSentiment;
}

interface PropertyProps {
  id: string;
  userId: string;
  address: string;
  kind: PropertyKind;
  transaction: TransactionType;
  price: number;
  surface: number;
  rooms: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  status: PropertyStatus;
  manualRank: number;
  documents: DocumentItem[];
  amenities: Amenity[];
  /** Storage keys, not usable URLs — see withPhotoAdded. */
  photos: string[];
  notes: string;
  tags: Tag[];
  createdAt: Date;
  /** Set once the owner soft-deletes the property; unset for a live property. */
  deletedAt?: Date;
}

/** Everything a caller supplies when creating a property; the rest is server-assigned. */
export type NewPropertyProps = Pick<
  PropertyProps,
  | 'id'
  | 'userId'
  | 'address'
  | 'kind'
  | 'transaction'
  | 'price'
  | 'surface'
  | 'rooms'
  | 'floor'
  | 'chargesMonthly'
  | 'dpe'
  | 'contact'
  | 'manualRank'
> & { createdAt?: Date };

export class Property extends Entity<string> {
  private constructor(private readonly props: PropertyProps) {
    super(props.id);
  }

  /** Validates business invariants; use this for anything originating outside the system. */
  static create(
    props: NewPropertyProps,
  ): Result<Property, InvalidPropertyFieldError> {
    if (props.address.trim().length === 0) {
      return Result.fail(
        new InvalidPropertyFieldError('address', 'Address must not be empty'),
      );
    }
    if (props.price <= 0) {
      return Result.fail(
        new InvalidPropertyFieldError('price', 'Price must be positive'),
      );
    }
    if (props.surface <= 0) {
      return Result.fail(
        new InvalidPropertyFieldError('surface', 'Surface must be positive'),
      );
    }
    if (props.rooms <= 0) {
      return Result.fail(
        new InvalidPropertyFieldError('rooms', 'Rooms must be at least 1'),
      );
    }
    if (props.floor !== undefined && props.floor < 0) {
      return Result.fail(
        new InvalidPropertyFieldError('floor', 'Floor cannot be negative'),
      );
    }
    if (props.chargesMonthly !== undefined && props.chargesMonthly < 0) {
      return Result.fail(
        new InvalidPropertyFieldError(
          'chargesMonthly',
          'Monthly charges cannot be negative',
        ),
      );
    }

    return Result.ok(
      new Property({
        ...props,
        status: 'to_visit',
        documents: [],
        amenities: [],
        photos: [],
        notes: '',
        tags: [],
        createdAt: props.createdAt ?? new Date(),
      }),
    );
  }

  /** Rehydrates a property already known to be valid (e.g. read back from storage). */
  static restore(props: PropertyProps): Property {
    return new Property(props);
  }

  get userId(): string {
    return this.props.userId;
  }

  get address(): string {
    return this.props.address;
  }

  get kind(): PropertyKind {
    return this.props.kind;
  }

  get transaction(): TransactionType {
    return this.props.transaction;
  }

  get price(): number {
    return this.props.price;
  }

  get surface(): number {
    return this.props.surface;
  }

  get rooms(): number {
    return this.props.rooms;
  }

  get floor(): number | undefined {
    return this.props.floor;
  }

  get chargesMonthly(): number | undefined {
    return this.props.chargesMonthly;
  }

  get dpe(): DpeGrade | undefined {
    return this.props.dpe;
  }

  get contact(): string | undefined {
    return this.props.contact;
  }

  get status(): PropertyStatus {
    return this.props.status;
  }

  get manualRank(): number {
    return this.props.manualRank;
  }

  get documents(): DocumentItem[] {
    return this.props.documents;
  }

  get amenities(): Amenity[] {
    return this.props.amenities;
  }

  get photos(): string[] {
    return this.props.photos;
  }

  get notes(): string {
    return this.props.notes;
  }

  get tags(): Tag[] {
    return this.props.tags;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get deletedAt(): Date | undefined {
    return this.props.deletedAt;
  }

  /** Existing checklist entry's id for this category+label, if this property already has one. */
  documentIdFor(category: DocumentCategory, label: string): string | undefined {
    return this.props.documents.find(
      (d) => d.category === category && d.label === label,
    )?.id;
  }

  /**
   * Marks a checklist entry as received with its uploaded file, creating it if
   * `input.id` doesn't match an existing entry (see `documentIdFor`) or replacing
   * it in place otherwise. Returns a new Property — this entity is immutable.
   */
  withDocumentReceived(input: {
    id: string;
    category: DocumentCategory;
    label: string;
    fileKey: string;
    fileUrl: string;
  }): Property {
    const doc: DocumentItem = {
      id: input.id,
      category: input.category,
      label: input.label,
      status: 'received',
      fileKey: input.fileKey,
      fileUrl: input.fileUrl,
    };
    const existingIndex = this.props.documents.findIndex(
      (d) => d.id === input.id,
    );
    const documents =
      existingIndex >= 0
        ? this.props.documents.map((d, i) => (i === existingIndex ? doc : d))
        : [...this.props.documents, doc];

    return new Property({ ...this.props, documents });
  }

  /**
   * Appends an uploaded visit photo's storage key — NOT a usable URL. Resolve
   * via FileStoragePort.getUrl before returning a property to a client.
   * Returns a new Property — immutable.
   */
  withPhotoAdded(key: string): Property {
    return new Property({ ...this.props, photos: [...this.props.photos, key] });
  }

  /**
   * Marks the property as removed by its owner without touching storage or
   * the row itself — a recoverable "hide this from my list", distinct from
   * DeletePropertyUseCase's permanent erasure. Returns a new Property.
   */
  withSoftDeleted(deletedAt: Date = new Date()): Property {
    return new Property({ ...this.props, deletedAt });
  }
}
