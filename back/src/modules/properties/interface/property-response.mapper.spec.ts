import { FakeFileStorage } from '../../../shared/storage/fake-file-storage';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import { FakePropertiesRepository } from '../application/fake-properties.repository';
import { UploadPropertyDocumentUseCase } from '../application/upload-property-document.use-case';
import { UploadPropertyPhotoUseCase } from '../application/upload-property-photo.use-case';
import { PropertyResponseMapper } from './property-response.mapper';

describe('PropertyResponseMapper', () => {
  it('resolves each document and photo key to a signed URL, never leaking the raw key', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const mapper = new PropertyResponseMapper(storage);

    const created = await new CreatePropertyUseCase(repo).execute({
      userId: 'u1',
      address: '12 rue des Lilas, Lyon 6e',
      kind: 'apartment',
      transaction: 'buy',
      price: 285000,
      surface: 62,
      rooms: 3,
    });
    if (!created.ok) throw created.error;

    const withDoc = await new UploadPropertyDocumentUseCase(
      repo,
      storage,
    ).execute({
      userId: 'u1',
      propertyId: created.value.property.id,
      category: 'energy',
      label: 'DPE',
      file: { buffer: Buffer.from('pdf'), mimetype: 'application/pdf' },
    });
    if (!withDoc.ok) throw withDoc.error;

    const withPhoto = await new UploadPropertyPhotoUseCase(
      repo,
      storage,
    ).execute({
      userId: 'u1',
      propertyId: created.value.property.id,
      file: { buffer: Buffer.from('jpeg'), mimetype: 'image/jpeg' },
    });
    if (!withPhoto.ok) throw withPhoto.error;

    const response = await mapper.toResponse(withPhoto.value.property);

    expect(response.documents).toHaveLength(1);
    expect(response.documents[0].fileUrl).toMatch(/^fake-signed:\/\//);
    expect(response.photos).toHaveLength(1);
    expect(response.photos[0]).toMatch(/^fake-signed:\/\//);
    expect(JSON.stringify(response)).not.toContain('fake://');
  });

  it('includes the listing URL when the property has one', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const mapper = new PropertyResponseMapper(storage);

    const created = await new CreatePropertyUseCase(repo).execute({
      userId: 'u1',
      address: '12 rue des Lilas, Lyon 6e',
      kind: 'apartment',
      transaction: 'buy',
      price: 285000,
      surface: 62,
      rooms: 3,
      listingUrl: 'https://www.seloger.com/annonces/12345',
    });
    if (!created.ok) throw created.error;

    const response = await mapper.toResponse(created.value.property);

    expect(response.listingUrl).toBe('https://www.seloger.com/annonces/12345');
  });

  it('returns empty documents/photos without calling the storage port', async () => {
    const repo = new FakePropertiesRepository();
    const storage = new FakeFileStorage();
    const mapper = new PropertyResponseMapper(storage);

    const created = await new CreatePropertyUseCase(repo).execute({
      userId: 'u1',
      address: '5 impasse du Parc, Villeurbanne',
      kind: 'house',
      transaction: 'buy',
      price: 410000,
      surface: 98,
      rooms: 4,
    });
    if (!created.ok) throw created.error;

    const response = await mapper.toResponse(created.value.property);

    expect(response.documents).toEqual([]);
    expect(response.photos).toEqual([]);
    expect(storage.signedUrlsRequested).toEqual([]);
  });
});
