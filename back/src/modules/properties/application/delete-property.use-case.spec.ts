import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { DeletePropertyUseCase } from './delete-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { UploadPropertyDocumentUseCase } from './upload-property-document.use-case';
import { UploadPropertyPhotoUseCase } from './upload-property-photo.use-case';
import { FakeFileStorage } from '../../../shared/storage/fake-file-storage';

async function seedPropertyWithFiles(
  repo: FakePropertiesRepository,
  storage: FakeFileStorage,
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

  const docResult = await new UploadPropertyDocumentUseCase(
    repo,
    storage,
  ).execute({
    userId,
    propertyId: created.value.property.id,
    category: 'energy',
    label: 'DPE',
    file: { buffer: Buffer.from('pdf'), mimetype: 'application/pdf' },
  });
  if (!docResult.ok) throw docResult.error;

  const photoResult = await new UploadPropertyPhotoUseCase(
    repo,
    storage,
  ).execute({
    userId,
    propertyId: created.value.property.id,
    file: { buffer: Buffer.from('jpg'), mimetype: 'image/jpeg' },
  });
  if (!photoResult.ok) throw photoResult.error;

  return photoResult.value.property;
}

describe('DeletePropertyUseCase', () => {
  it('deletes every referenced file and the row', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedPropertyWithFiles(repo, storage);
    const useCase = new DeletePropertyUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.failedFileDeletions).toEqual([]);
    expect(storage.deleted).toEqual([
      property.documents[0].fileKey,
      property.photos[0],
    ]);
    expect(await repo.findById(property.id)).toBeNull();
  });

  it('deletes a property with no files fine (empty arrays, no crash)', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const created = await new CreatePropertyUseCase(repo).execute({
      userId: 'u1',
      address: 'a',
      kind: 'apartment',
      transaction: 'buy',
      price: 1,
      surface: 1,
      rooms: 1,
    });
    if (!created.ok) throw created.error;
    const useCase = new DeletePropertyUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: created.value.property.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.failedFileDeletions).toEqual([]);
    expect(await repo.findById(created.value.property.id)).toBeNull();
  });

  it('still deletes the row and reports which files failed when one storage delete fails', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedPropertyWithFiles(repo, storage);
    const failingKey = property.documents[0].fileKey as string;
    storage.deleteFailuresFor.add(failingKey);
    const useCase = new DeletePropertyUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.failedFileDeletions).toEqual([failingKey]);
    // The photo delete was still attempted despite the document delete failing.
    expect(storage.deleted).toEqual([property.photos[0]]);
    expect(await repo.findById(property.id)).toBeNull();
  });

  it('fails with PropertyNotFoundError for an unknown property, without touching storage', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const useCase = new DeletePropertyUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
    expect(storage.deleted).toEqual([]);
  });

  it("fails with PropertyOwnershipError when the caller isn't the owner, without touching storage", async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedPropertyWithFiles(repo, storage, 'u1');
    const useCase = new DeletePropertyUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect(await repo.findById(property.id)).not.toBeNull();
    expect(storage.deleted).toEqual([]);
  });
});
