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
  postalCode?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  kind: PropertyKind;
  transaction: TransactionType;
  price: number;
  surface: number;
  rooms: number;
  floor?: number;
  chargesMonthly?: number;
  dpe?: DpeGrade;
  contact?: string;
  /** URL of the original listing/ad, so the owner can reopen it quickly. */
  listingUrl?: string;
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
  | 'postalCode'
  | 'city'
  | 'latitude'
  | 'longitude'
  | 'kind'
  | 'transaction'
  | 'price'
  | 'surface'
  | 'rooms'
  | 'floor'
  | 'chargesMonthly'
  | 'dpe'
  | 'contact'
  | 'listingUrl'
  | 'manualRank'
> & { createdAt?: Date };

/**
 * A caller's editable fields for an existing property (PATCH semantics — a
 * key that's `undefined` here means "leave unchanged", not "clear it").
 * documents/photos/tags/manualRank are deliberately excluded: they each have
 * their own dedicated use case, not general field editing.
 */
export type PropertyUpdateProps = Partial<
  Pick<
    PropertyProps,
    | 'address'
    | 'postalCode'
    | 'city'
    | 'latitude'
    | 'longitude'
    | 'kind'
    | 'transaction'
    | 'price'
    | 'surface'
    | 'rooms'
    | 'floor'
    | 'chargesMonthly'
    | 'dpe'
    | 'contact'
    | 'listingUrl'
    | 'status'
    | 'notes'
  >
>;

type ValidatableScalars = Pick<
  PropertyProps,
  | 'address'
  | 'latitude'
  | 'longitude'
  | 'price'
  | 'surface'
  | 'rooms'
  | 'floor'
  | 'chargesMonthly'
  | 'listingUrl'
>;

export class Property extends Entity<string> {
  private constructor(private readonly props: PropertyProps) {
    super(props.id);
  }

  /**
   * The invariants both `create` and `update` must hold — kept in one place
   * so the two can't drift on what counts as a valid property.
   */
  private static validateScalars(
    props: ValidatableScalars,
  ): InvalidPropertyFieldError | null {
    if (props.address.trim().length === 0) {
      return new InvalidPropertyFieldError(
        'address',
        'Address must not be empty',
      );
    }
    if (props.price <= 0) {
      return new InvalidPropertyFieldError('price', 'Price must be positive');
    }
    if (props.surface <= 0) {
      return new InvalidPropertyFieldError(
        'surface',
        'Surface must be positive',
      );
    }
    if (props.rooms <= 0) {
      return new InvalidPropertyFieldError('rooms', 'Rooms must be at least 1');
    }
    if (props.floor !== undefined && props.floor < 0) {
      return new InvalidPropertyFieldError('floor', 'Floor cannot be negative');
    }
    if (props.chargesMonthly !== undefined && props.chargesMonthly < 0) {
      return new InvalidPropertyFieldError(
        'chargesMonthly',
        'Monthly charges cannot be negative',
      );
    }
    if (
      props.latitude !== undefined &&
      (!Number.isFinite(props.latitude) ||
        props.latitude < -90 ||
        props.latitude > 90)
    ) {
      return new InvalidPropertyFieldError(
        'latitude',
        'Latitude must be between -90 and 90',
      );
    }
    if (
      props.longitude !== undefined &&
      (!Number.isFinite(props.longitude) ||
        props.longitude < -180 ||
        props.longitude > 180)
    ) {
      return new InvalidPropertyFieldError(
        'longitude',
        'Longitude must be between -180 and 180',
      );
    }
    if (
      props.listingUrl !== undefined &&
      !Property.isAbsoluteHttpUrl(props.listingUrl)
    ) {
      return new InvalidPropertyFieldError(
        'listingUrl',
        'Listing URL must be a valid absolute http(s) URL',
      );
    }
    return null;
  }

  private static isAbsoluteHttpUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /** Validates business invariants; use this for anything originating outside the system. */
  static create(
    props: NewPropertyProps,
  ): Result<Property, InvalidPropertyFieldError> {
    const error = Property.validateScalars(props);
    if (error) return Result.fail(error);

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

  get postalCode(): string | undefined {
    return this.props.postalCode;
  }

  get city(): string | undefined {
    return this.props.city;
  }

  get latitude(): number | undefined {
    return this.props.latitude;
  }

  get longitude(): number | undefined {
    return this.props.longitude;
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

  get listingUrl(): string | undefined {
    return this.props.listingUrl;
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

  /**
   * Appends a new tag with a server-assigned id. Validated like any other
   * caller-supplied input (see `validateScalars`'s sibling reasoning) —
   * label must be non-empty, sentiment must be one of the two allowed
   * values — so an invalid tag can't be created even by a direct domain
   * call that bypassed DTO validation. Returns a new Property, or the
   * validation failure without mutating this instance.
   */
  withTagAdded(
    id: string,
    label: string,
    sentiment: TagSentiment,
  ): Result<Property, InvalidPropertyFieldError> {
    if (label.trim().length === 0) {
      return Result.fail(
        new InvalidPropertyFieldError('label', 'Tag label must not be empty'),
      );
    }
    if (sentiment !== 'positive' && sentiment !== 'negative') {
      return Result.fail(
        new InvalidPropertyFieldError(
          'sentiment',
          'Tag sentiment must be "positive" or "negative"',
        ),
      );
    }

    const tag: Tag = { id, label, sentiment };
    return Result.ok(
      new Property({ ...this.props, tags: [...this.props.tags, tag] }),
    );
  }

  /**
   * Removes a tag by id. Removing an id that isn't present is a clean
   * no-op (returns an equivalent Property) rather than an error — there's
   * nothing meaningfully wrong with a caller trying to remove a tag that's
   * already gone (e.g. a retried or racing request). Returns a new
   * Property — immutable, like every other mutation here.
   */
  withTagRemoved(tagId: string): Property {
    return new Property({
      ...this.props,
      tags: this.props.tags.filter((t) => t.id !== tagId),
    });
  }

  /**
   * Applies a partial edit (PATCH semantics: a key absent from `patch`, i.e.
   * `undefined`, leaves that field unchanged) and re-validates the resulting
   * state with the same rules `create` enforces — an update can never produce
   * a property `create` would have rejected. Returns a new Property, or the
   * validation failure without mutating this instance.
   */
  update(
    patch: PropertyUpdateProps,
  ): Result<Property, InvalidPropertyFieldError> {
    const merged: PropertyProps = {
      ...this.props,
      address: patch.address ?? this.props.address,
      kind: patch.kind ?? this.props.kind,
      transaction: patch.transaction ?? this.props.transaction,
      price: patch.price ?? this.props.price,
      surface: patch.surface ?? this.props.surface,
      rooms: patch.rooms ?? this.props.rooms,
      floor: patch.floor !== undefined ? patch.floor : this.props.floor,
      chargesMonthly:
        patch.chargesMonthly !== undefined
          ? patch.chargesMonthly
          : this.props.chargesMonthly,
      dpe: patch.dpe !== undefined ? patch.dpe : this.props.dpe,
      contact: patch.contact !== undefined ? patch.contact : this.props.contact,
      listingUrl:
        patch.listingUrl !== undefined
          ? patch.listingUrl
          : this.props.listingUrl,
      status: patch.status ?? this.props.status,
      notes: patch.notes ?? this.props.notes,
    };

    const error = Property.validateScalars(merged);
    if (error) return Result.fail(error);

    return Result.ok(new Property(merged));
  }
}
