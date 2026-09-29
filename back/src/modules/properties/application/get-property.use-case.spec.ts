import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { GetPropertyUseCase } from './get-property.use-case';

async function seedProperty(repo: FakePropertiesRepository, userId = 'u1') {
  const created = await new CreatePropertyUseCase(repo).execute({
    userId,
    address: '12 rue des Lilas, Lyon 6e',
    kind: 'apartment',
    transaction: 'buy',
    price: 285000,
    surface: 62,
    rooms: 3,
  });
  if (!created.ok) throw created.error;
  return created.value.property;
}

describe('GetPropertyUseCase', () => {
  it('returns the property when it exists and belongs to the caller', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo, 'u1');
    const useCase = new GetPropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.id).toBe(property.id);
    expect(result.value.property.documents).toEqual([]);
    expect(result.value.property.photos).toEqual([]);
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new GetPropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner", async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo, 'u1');
    const useCase = new GetPropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
  });
});
