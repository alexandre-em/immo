import { InvalidPropertyFieldError } from './properties.errors';
import { Property } from './property.entity';

function validProps(
  overrides: Partial<Parameters<typeof Property.create>[0]> = {},
) {
  return {
    id: 'p1',
    userId: 'u1',
    address: '12 rue des Lilas, Lyon 6e',
    kind: 'apartment' as const,
    transaction: 'buy' as const,
    price: 285000,
    surface: 62,
    rooms: 3,
    manualRank: 0,
    ...overrides,
  };
}

describe('Property', () => {
  it('creates a valid property with server-assigned defaults', () => {
    const result = Property.create(validProps());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.status).toBe('to_visit');
    expect(result.value.documents).toEqual([]);
    expect(result.value.amenities).toEqual([]);
    expect(result.value.photos).toEqual([]);
    expect(result.value.tags).toEqual([]);
    expect(result.value.notes).toBe('');
    expect(result.value.createdAt).toBeInstanceOf(Date);
  });

  it('rejects an empty address', () => {
    const result = Property.create(validProps({ address: '   ' }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
    expect(result.error.field).toBe('address');
  });

  it('rejects a non-positive price', () => {
    const result = Property.create(validProps({ price: 0 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('price');
  });

  it('rejects a non-positive surface', () => {
    const result = Property.create(validProps({ surface: -10 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('surface');
  });

  it('rejects zero rooms', () => {
    const result = Property.create(validProps({ rooms: 0 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('rooms');
  });

  it('rejects a negative floor', () => {
    const result = Property.create(validProps({ floor: -1 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('floor');
  });

  it('rejects negative monthly charges', () => {
    const result = Property.create(validProps({ chargesMonthly: -50 }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('chargesMonthly');
  });

  it('accepts optional fields when valid', () => {
    const result = Property.create(
      validProps({
        floor: 2,
        chargesMonthly: 180,
        dpe: 'C',
        contact: 'agence@example.com',
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.floor).toBe(2);
    expect(result.value.chargesMonthly).toBe(180);
    expect(result.value.dpe).toBe('C');
    expect(result.value.contact).toBe('agence@example.com');
  });

  describe('withDocumentReceived', () => {
    it('creates a new checklist entry when no id matches an existing one', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const updated = property.value.withDocumentReceived({
        id: 'doc1',
        category: 'energy',
        label: 'DPE',
        fileKey: 'properties/p1/documents/doc1',
        fileUrl: 'http://storage.local/properties/p1/documents/doc1',
      });

      expect(updated.documents).toEqual([
        {
          id: 'doc1',
          category: 'energy',
          label: 'DPE',
          status: 'received',
          fileKey: 'properties/p1/documents/doc1',
          fileUrl: 'http://storage.local/properties/p1/documents/doc1',
        },
      ]);
      // immutable: the original is untouched
      expect(property.value.documents).toEqual([]);
    });

    it('replaces the matching entry in place when the id already exists', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const first = property.value.withDocumentReceived({
        id: 'doc1',
        category: 'energy',
        label: 'DPE',
        fileKey: 'k1',
        fileUrl: 'u1',
      });
      const second = first.withDocumentReceived({
        id: 'doc1',
        category: 'energy',
        label: 'DPE',
        fileKey: 'k2',
        fileUrl: 'u2',
      });

      expect(second.documents).toHaveLength(1);
      expect(second.documents[0].fileKey).toBe('k2');
    });
  });

  describe('documentIdFor', () => {
    it('finds the existing id for a matching category+label', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;
      const withDoc = property.value.withDocumentReceived({
        id: 'doc1',
        category: 'tax',
        label: 'Taxe foncière',
        fileKey: 'k',
        fileUrl: 'u',
      });

      expect(withDoc.documentIdFor('tax', 'Taxe foncière')).toBe('doc1');
      expect(withDoc.documentIdFor('tax', 'Other label')).toBeUndefined();
    });
  });

  describe('withPhotoAdded', () => {
    it('appends the URL without touching the original', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const updated = property.value.withPhotoAdded(
        'http://storage.local/p1.jpg',
      );

      expect(updated.photos).toEqual(['http://storage.local/p1.jpg']);
      expect(property.value.photos).toEqual([]);
    });
  });

  describe('withSoftDeleted', () => {
    it('sets deletedAt without touching the original', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;
      expect(property.value.deletedAt).toBeUndefined();

      const updated = property.value.withSoftDeleted();

      expect(updated.deletedAt).toBeInstanceOf(Date);
      expect(property.value.deletedAt).toBeUndefined();
    });

    it('accepts an explicit timestamp', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;
      const at = new Date('2026-01-01T00:00:00Z');

      const updated = property.value.withSoftDeleted(at);

      expect(updated.deletedAt).toEqual(at);
    });
  });
});
