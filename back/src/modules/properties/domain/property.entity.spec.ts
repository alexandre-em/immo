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
        listingUrl: 'https://www.seloger.com/annonces/12345',
      }),
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.floor).toBe(2);
    expect(result.value.chargesMonthly).toBe(180);
    expect(result.value.dpe).toBe('C');
    expect(result.value.contact).toBe('agence@example.com');
    expect(result.value.listingUrl).toBe(
      'https://www.seloger.com/annonces/12345',
    );
  });

  it('accepts a property with no listing URL', () => {
    const result = Property.create(validProps());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.listingUrl).toBeUndefined();
  });

  it('rejects a listing URL that is not a valid absolute http(s) URL', () => {
    const result = Property.create(validProps({ listingUrl: 'not-a-url' }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
    expect(result.error.field).toBe('listingUrl');
  });

  it('rejects a listing URL using a non-http(s) scheme', () => {
    const result = Property.create(
      validProps({ listingUrl: 'javascript:alert(1)' }),
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.field).toBe('listingUrl');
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

  describe('withTagAdded', () => {
    it('appends a tag with the given id without touching the original', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.withTagAdded('t1', 'Lumineux', 'positive');

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.tags).toEqual([
        { id: 't1', label: 'Lumineux', sentiment: 'positive' },
      ]);
      expect(property.value.tags).toEqual([]);
    });

    it('rejects an empty label', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.withTagAdded('t1', '   ', 'positive');

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
      expect(result.error.field).toBe('label');
    });

    it('rejects a sentiment outside the allowed set', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      // @ts-expect-error deliberately invalid, mirrors what an unchecked caller could pass
      const result = property.value.withTagAdded('t1', 'Bruit', 'neutral');

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.field).toBe('sentiment');
    });
  });

  describe('withTagRemoved', () => {
    it('removes the matching tag without touching the original', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;
      const added = property.value.withTagAdded('t1', 'Lumineux', 'positive');
      if (!added.ok) throw added.error;

      const updated = added.value.withTagRemoved('t1');

      expect(updated.tags).toEqual([]);
      expect(added.value.tags).toHaveLength(1);
    });

    it('is a no-op when the tag id does not exist', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;
      const added = property.value.withTagAdded('t1', 'Lumineux', 'positive');
      if (!added.ok) throw added.error;

      const updated = added.value.withTagRemoved('does-not-exist');

      expect(updated.tags).toEqual(added.value.tags);
    });
  });

  describe('update', () => {
    it('changes only the fields present in the patch', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({ price: 300000 });

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.price).toBe(300000);
      expect(result.value.address).toBe(property.value.address);
      expect(result.value.rooms).toBe(property.value.rooms);
      // immutable: the original is untouched
      expect(property.value.price).toBe(285000);
    });

    it('applies several fields at once', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({
        status: 'negotiating',
        notes: 'Bruit rue le soir',
        contact: 'agence@example.com',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.status).toBe('negotiating');
      expect(result.value.notes).toBe('Bruit rue le soir');
      expect(result.value.contact).toBe('agence@example.com');
    });

    it('leaves an optional field untouched when absent from the patch', () => {
      const property = Property.create(validProps({ floor: 2 }));
      if (!property.ok) throw property.error;

      const result = property.value.update({ price: 290000 });

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.floor).toBe(2);
    });

    it('rejects a patch that would make the price non-positive', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({ price: -1 });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
      expect(result.error.field).toBe('price');
      // rejected update never mutates the original
      expect(property.value.price).toBe(285000);
    });

    it('rejects a patch that would make the address empty', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({ address: '   ' });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.field).toBe('address');
    });

    it('rejects a patch that would make floor negative', () => {
      const property = Property.create(validProps({ floor: 2 }));
      if (!property.ok) throw property.error;

      const result = property.value.update({ floor: -1 });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.field).toBe('floor');
    });

    it('sets the listing URL', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({
        listingUrl: 'https://www.seloger.com/annonces/12345',
      });

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.listingUrl).toBe(
        'https://www.seloger.com/annonces/12345',
      );
    });

    it('rejects a patch with an invalid listing URL', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({ listingUrl: 'not-a-url' });

      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.error.field).toBe('listingUrl');
    });

    it('an empty patch changes nothing and still passes validation', () => {
      const property = Property.create(validProps());
      if (!property.ok) throw property.error;

      const result = property.value.update({});

      expect(result.ok).toBe(true);
      if (!result.ok) return;
      expect(result.value.price).toBe(property.value.price);
      expect(result.value.address).toBe(property.value.address);
    });
  });
  it('stores optional postalCode, city and validates GPS coordinates', () => {
    const valid = Property.create({
      id: 'p-geo',
      userId: 'u1',
      address: '14 rue de la Paix',
      postalCode: '69001',
      city: 'Lyon',
      latitude: 45.764,
      longitude: 4.8357,
      kind: 'apartment',
      transaction: 'buy',
      price: 320000,
      surface: 68,
      rooms: 3,
      manualRank: 0,
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.value.postalCode).toBe('69001');
      expect(valid.value.city).toBe('Lyon');
      expect(valid.value.latitude).toBe(45.764);
      expect(valid.value.longitude).toBe(4.8357);
    }

    const invalidLat = Property.create({
      id: 'p-bad-lat',
      userId: 'u1',
      address: '14 rue de la Paix',
      latitude: 95,
      kind: 'apartment',
      transaction: 'buy',
      price: 320000,
      surface: 68,
      rooms: 3,
      manualRank: 0,
    });
    expect(invalidLat.ok).toBe(false);
  });
});
