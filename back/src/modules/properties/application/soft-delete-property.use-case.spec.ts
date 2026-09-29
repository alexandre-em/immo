import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { SoftDeletePropertyUseCase } from './soft-delete-property.use-case';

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

describe('SoftDeletePropertyUseCase', () => {
  it('marks the property deleted without touching the row otherwise', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new SoftDeletePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
    });

    expect(result.ok).toBe(true);
    const stillThere = await repo.findByIdIncludingDeleted(property.id);
    expect(stillThere).not.toBeNull();
    expect(stillThere?.deletedAt).toBeInstanceOf(Date);
    expect(stillThere?.address).toBe(property.address);
  });

  it('a soft-deleted property is gone from the normal (filtered) findById', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new SoftDeletePropertyUseCase(repo);

    await useCase.execute({ userId: 'u1', propertyId: property.id });

    expect(await repo.findById(property.id)).toBeNull();
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new SoftDeletePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it('fails with PropertyNotFoundError for an already soft-deleted property', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new SoftDeletePropertyUseCase(repo);
    await useCase.execute({ userId: 'u1', propertyId: property.id });

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner, without deleting it", async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo, 'u1');
    const useCase = new SoftDeletePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect(await repo.findById(property.id)).not.toBeNull();
  });
});
