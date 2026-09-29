import { FakeFileStorage } from '../../../shared/storage/fake-file-storage';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { UploadPropertyDocumentUseCase } from './upload-property-document.use-case';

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

describe('UploadPropertyDocumentUseCase', () => {
  it('uploads the file and marks the checklist entry as received', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo);
    const useCase = new UploadPropertyDocumentUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      category: 'energy',
      label: 'DPE',
      file: { buffer: Buffer.from('pdf-bytes'), mimetype: 'application/pdf' },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.documents).toEqual([
      expect.objectContaining({
        category: 'energy',
        label: 'DPE',
        status: 'received',
        fileKey: `properties/${property.id}/documents/${result.value.property.documents[0].id}`,
        fileUrl: `fake://properties/${property.id}/documents/${result.value.property.documents[0].id}`,
      }),
    ]);
    expect(storage.uploaded).toHaveLength(1);
    expect(storage.uploaded[0].contentType).toBe('application/pdf');
    const saved = await repo.findById(property.id);
    expect(saved?.documents).toHaveLength(1);
  });

  it('replaces the same checklist entry on a second upload for the same category+label', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo);
    const useCase = new UploadPropertyDocumentUseCase(repo, storage);

    const first = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      category: 'tax',
      label: 'Taxe foncière',
      file: { buffer: Buffer.from('a'), mimetype: 'application/pdf' },
    });
    const second = await useCase.execute({
      userId: 'u1',
      propertyId: property.id,
      category: 'tax',
      label: 'Taxe foncière',
      file: { buffer: Buffer.from('b'), mimetype: 'application/pdf' },
    });

    expect(first.ok && second.ok).toBe(true);
    if (!first.ok || !second.ok) return;
    expect(second.value.property.documents).toHaveLength(1);
    expect(second.value.property.documents[0].id).toBe(
      first.value.property.documents[0].id,
    );
    expect(storage.uploaded).toHaveLength(2);
  });

  it('fails with PropertyNotFoundError for an unknown property', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const useCase = new UploadPropertyDocumentUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'u1',
      propertyId: 'does-not-exist',
      category: 'energy',
      label: 'DPE',
      file: { buffer: Buffer.from('x'), mimetype: 'application/pdf' },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyNotFoundError);
    expect(storage.uploaded).toHaveLength(0);
  });

  it('fails with PropertyOwnershipError when the caller is not the owner', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const property = await seedProperty(repo, 'u1');
    const useCase = new UploadPropertyDocumentUseCase(repo, storage);

    const result = await useCase.execute({
      userId: 'someone-else',
      propertyId: property.id,
      category: 'energy',
      label: 'DPE',
      file: { buffer: Buffer.from('x'), mimetype: 'application/pdf' },
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(PropertyOwnershipError);
    expect(storage.uploaded).toHaveLength(0);
  });
});
