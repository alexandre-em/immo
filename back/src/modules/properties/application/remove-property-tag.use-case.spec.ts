import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { AddPropertyTagUseCase } from './add-property-tag.use-case';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { RemovePropertyTagUseCase } from './remove-property-tag.use-case';

async function seedPropertyWithTag(
  repo: FakePropertiesRepository,
  userId = 'u1',
) {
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

  const tagged = await new AddPropertyTagUseCase(repo).execute({
    userId,
    propertyId: created.value.property.id,
    label: 'Lumineux',
    sentiment: 'positive',
  });
  if (!tagged.ok) throw tagged.error;
  return tagged.value.property;
}

describe('RemovePropertyTagUseCase', () => {
  it('removes the matching tag and persists it', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedPropertyWithTag(repo);
    const useCase = new RemovePropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      tagId: property.tags[0].id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.tags).toEqual([]);
    expect((await repo.findById(property.id))?.tags).toEqual([]);
  });

  it('is a clean no-op when the tag id does not exist', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedPropertyWithTag(repo);
    const useCase = new RemovePropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      tagId: 'does-not-exist',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.tags).toHaveLength(1);
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new RemovePropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
      tagId: 't1',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it('fails with PropertyNotFoundError for a soft-deleted property', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedPropertyWithTag(repo);
    await repo.save(property.withSoftDeleted());
    const useCase = new RemovePropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      tagId: property.tags[0].id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner, without changing it", async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedPropertyWithTag(repo, 'u1');
    const useCase = new RemovePropertyTagUseCase(repo);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
      tagId: property.tags[0].id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect((await repo.findById(property.id))?.tags).toHaveLength(1);
  });
});
