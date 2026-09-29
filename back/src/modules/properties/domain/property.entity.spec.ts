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
});
