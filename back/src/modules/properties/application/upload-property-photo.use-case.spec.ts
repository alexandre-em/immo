import { FakeFileStorage } from '../../../shared/storage/fake-file-storage';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { UploadPropertyPhotoUseCase } from './upload-property-photo.use-case';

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

describe('UploadPropertyPhotoUseCase', () => {
  it('uploads the file and appends its storage key to photos', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo);
    const useCase = new UploadPropertyPhotoUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      file: { buffer: Buffer.from('jpeg-bytes'), mimetype: 'image/jpeg' },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.photos).toHaveLength(1);
    expect(result.value.property.photos[0]).toMatch(
      new RegExp(`^properties/${property.id}/photos/`),
    );
    expect(storage.uploaded[0].contentType).toBe('image/jpeg');
  });

  it('appends rather than replaces on successive uploads', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo);
    const useCase = new UploadPropertyPhotoUseCase(repo, storage);

    await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      file: { buffer: Buffer.from('a'), mimetype: 'image/jpeg' },
    });
    const second = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      file: { buffer: Buffer.from('b'), mimetype: 'image/jpeg' },
    });

    expect(second.ok && second.value.property.photos).toHaveLength(2);
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const useCase = new UploadPropertyPhotoUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
      file: { buffer: Buffer.from('x'), mimetype: 'image/jpeg' },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
  });

  it('fails with PropertyOwnershipError when the caller is not the owner', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo, 'u1');
    const useCase = new UploadPropertyPhotoUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
      file: { buffer: Buffer.from('x'), mimetype: 'image/jpeg' },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
  });
});
