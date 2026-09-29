import {
  InvalidPropertyFieldError,
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { AddPropertyTagUseCase } from './add-property-tag.use-case';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';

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

describe('AddPropertyTagUseCase', () => {
  it('adds a tag with a server-assigned id and persists it', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new AddPropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      label: 'Lumineux',
      sentiment: 'positive',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.tags).toHaveLength(1);
    expect(result.value.property.tags[0]).toMatchObject({
      label: 'Lumineux',
      sentiment: 'positive',
    });
    expect(result.value.property.tags[0].id).toEqual(expect.any(String));

    const stored = await repo.findById(property.id);
    expect(stored?.tags).toHaveLength(1);
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new AddPropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
      label: 'Lumineux',
      sentiment: 'positive',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it('fails with PropertyNotFoundError for a soft-deleted property', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    await repo.save(property.withSoftDeleted());
    const useCase = new AddPropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      label: 'Lumineux',
      sentiment: 'positive',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner, without changing it", async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo, 'u1');
    const useCase = new AddPropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
      label: 'Lumineux',
      sentiment: 'positive',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect((await repo.findById(property.id))?.tags).toEqual([]);
  });

  it('fails with InvalidPropertyFieldError and does not persist an empty label', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new AddPropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      label: '   ',
      sentiment: 'positive',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
    expect((await repo.findById(property.id))?.tags).toEqual([]);
  });
});
