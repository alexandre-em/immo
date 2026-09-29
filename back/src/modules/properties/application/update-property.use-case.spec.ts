import {
  InvalidPropertyFieldError,
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { UpdatePropertyUseCase } from './update-property.use-case';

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

describe('UpdatePropertyUseCase', () => {
  it('updates a single field and leaves the rest untouched', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      price: 300000,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.price).toBe(300000);
    expect(result.value.property.address).toBe(property.address);
    expect(result.value.property.rooms).toBe(property.rooms);
  });

  it('updates several fields at once and persists them', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      status: 'negotiating',
      notes: 'Bruit rue le soir',
    });

    expect(result.ok).toBe(true);
    const stored = await repo.findById(property.id);
    expect(stored?.status).toBe('negotiating');
    expect(stored?.notes).toBe('Bruit rue le soir');
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
      price: 1000,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it('fails with PropertyNotFoundError for a soft-deleted property', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const softDeleted = property.withSoftDeleted();
    await repo.save(softDeleted);
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      price: 1000,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner, without changing it", async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo, 'u1');
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
      price: 1000,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect((await repo.findById(property.id))?.price).toBe(property.price);
  });

  it('fails with InvalidPropertyFieldError and does not persist an invalid patch', async () => {
    const repo = new FakePropertiesRepository();
    const property = await seedProperty(repo);
    const useCase = new UpdatePropertyUseCase(repo);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      price: -1,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
    expect((await repo.findById(property.id))?.price).toBe(property.price);
  });
});
