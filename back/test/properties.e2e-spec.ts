import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { FakeFileStorage } from './../src/shared/storage/fake-file-storage';
import { FILE_STORAGE } from './../src/shared/storage/file-storage.port';

jest.setTimeout(60_000);

describe('Properties (e2e)', () => {
  let mongod: MongoMemoryServer;
  let app: INestApplication;

  const validPayload = {
    address: '12 rue des Lilas, Lyon 6e',
    kind: 'apartment',
    transaction: 'buy',
    price: 285000,
    surface: 62,
    rooms: 3,
  };

  let storage: FakeFileStorage;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();

    storage = new FakeFileStorage();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(FILE_STORAGE)
      .useValue(storage)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await mongod.stop();
  });

  it('rejects requests with no x-user-id header', () => {
    return request(app.getHttpServer())
      .post('/properties')
      .send(validPayload)
      .expect(401);
  });

  it('creates a property owned by the caller, with server-assigned defaults', async () => {
    const response = await request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-1')
      .send(validPayload)
      .expect(201);

    expect(response.body).toMatchObject({
      userId: 'user-e2e-1',
      address: validPayload.address,
      status: 'to_visit',
      manualRank: 0,
      documents: [],
      amenities: [],
      photos: [],
      notes: '',
      tags: [],
    });
    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body.createdAt).toEqual(expect.any(String));
  });

  it('creates a property with a listing URL and returns it as-is', async () => {
    const response = await request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-listing-url')
      .send({
        ...validPayload,
        listingUrl: 'https://www.seloger.com/annonces/12345',
      })
      .expect(201);

    expect(response.body.listingUrl).toBe(
      'https://www.seloger.com/annonces/12345',
    );
  });

  it('rejects a malformed listing URL with 400', () => {
    return request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-listing-url-bad')
      .send({ ...validPayload, listingUrl: 'not-a-url' })
      .expect(400);
  });

  it('increments manualRank per owner across successive creations', async () => {
    await request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-2')
      .send(validPayload)
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-2')
      .send(validPayload)
      .expect(201);

    expect(second.body.manualRank).toBe(1);
  });

  it('rejects an invalid payload with 400', () => {
    return request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-3')
      .send({ ...validPayload, price: -1 })
      .expect(400);
  });

  it('rejects a malformed payload (wrong enum) with 400 before reaching the use case', () => {
    return request(app.getHttpServer())
      .post('/properties')
      .set('x-user-id', 'user-e2e-4')
      .send({ ...validPayload, kind: 'castle' })
      .expect(400);
  });

  describe('document upload', () => {
    it('uploads a document and marks the checklist entry as received', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-doc')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/documents`)
        .set('x-user-id', 'user-e2e-doc')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('%PDF-1.4 fake'), {
          filename: 'dpe.pdf',
          contentType: 'application/pdf',
        })
        .expect(201);

      expect(response.body.documents).toEqual([
        expect.objectContaining({
          category: 'energy',
          label: 'DPE',
          status: 'received',
        }),
      ]);
      expect(storage.uploaded).toHaveLength(1);
    });

    it('rejects a disallowed file type with 400', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-doc-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/documents`)
        .set('x-user-id', 'user-e2e-doc-2')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('#!/bin/sh'), {
          filename: 'script.sh',
          contentType: 'application/x-sh',
        })
        .expect(400);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .post('/properties/does-not-exist/documents')
        .set('x-user-id', 'user-e2e-doc-3')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('%PDF-1.4'), {
          filename: 'dpe.pdf',
          contentType: 'application/pdf',
        })
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/documents`)
        .set('x-user-id', 'someone-else')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('%PDF-1.4'), {
          filename: 'dpe.pdf',
          contentType: 'application/pdf',
        })
        .expect(403);
    });
  });

  describe('photo upload', () => {
    it('uploads a photo and appends it to the property', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-photo')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-photo')
        .attach('file', Buffer.from('fake-jpeg-bytes'), {
          filename: 'visit.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      expect(response.body.photos).toHaveLength(1);
    });

    it('rejects a disallowed file type with 400', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-photo-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-photo-2')
        .attach('file', Buffer.from('%PDF-1.4'), {
          filename: 'not-a-photo.pdf',
          contentType: 'application/pdf',
        })
        .expect(400);
    });
  });

  describe('get property', () => {
    it('returns the property with resolved (non-raw-key) document and photo URLs', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-get')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/documents`)
        .set('x-user-id', 'user-e2e-get')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('%PDF-1.4 fake'), {
          filename: 'dpe.pdf',
          contentType: 'application/pdf',
        })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-get')
        .attach('file', Buffer.from('fake-jpeg-bytes'), {
          filename: 'visit.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-get')
        .expect(200);

      expect(response.body.documents).toHaveLength(1);
      expect(response.body.documents[0].fileUrl).toMatch(/^fake-signed:\/\//);
      expect(response.body.photos).toHaveLength(1);
      expect(response.body.photos[0]).toMatch(/^fake-signed:\/\//);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .get('/properties/does-not-exist')
        .set('x-user-id', 'user-e2e-get-2')
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-get')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'someone-else')
        .expect(403);
    });

    it('rejects requests with no x-user-id header', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-get-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .expect(401);
    });
  });

  describe('delete property', () => {
    it('deletes the property and its files; a subsequent get returns 404', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-delete')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/documents`)
        .set('x-user-id', 'user-e2e-delete')
        .field('category', 'energy')
        .field('label', 'DPE')
        .attach('file', Buffer.from('%PDF-1.4 fake'), {
          filename: 'dpe.pdf',
          contentType: 'application/pdf',
        })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-delete')
        .attach('file', Buffer.from('fake-jpeg-bytes'), {
          filename: 'visit.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      const uploadedBefore = storage.uploaded.length;
      expect(uploadedBefore).toBeGreaterThanOrEqual(2);

      await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-delete')
        .expect(204);

      expect(storage.deleted).toHaveLength(2);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-delete')
        .expect(404);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .delete('/properties/does-not-exist')
        .set('x-user-id', 'user-e2e-delete-2')
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property, and does not delete it", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-delete')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}`)
        .set('x-user-id', 'someone-else')
        .expect(403);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'owner-delete')
        .expect(200);
    });

    it('rejects requests with no x-user-id header', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-delete-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}`)
        .expect(401);
    });
  });

  describe('soft delete property', () => {
    it('soft-deletes the property; a subsequent get returns 404', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-soft-delete')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'user-e2e-soft-delete')
        .expect(204);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-soft-delete')
        .expect(404);
    });

    it('does not touch storage — unlike hard delete', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-soft-delete-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-soft-delete-2')
        .attach('file', Buffer.from('fake-jpeg-bytes'), {
          filename: 'visit.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      const deletedBefore = storage.deleted.length;

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'user-e2e-soft-delete-2')
        .expect(204);

      expect(storage.deleted.length).toBe(deletedBefore);
    });

    it('a soft-deleted property can still be permanently erased afterwards', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-soft-then-hard')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/photos`)
        .set('x-user-id', 'user-e2e-soft-then-hard')
        .attach('file', Buffer.from('fake-jpeg-bytes'), {
          filename: 'visit.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'user-e2e-soft-then-hard')
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-soft-then-hard')
        .expect(204);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .post('/properties/does-not-exist/soft-delete')
        .set('x-user-id', 'user-e2e-soft-delete-3')
        .expect(404);
    });

    it('returns 404 for an already soft-deleted property', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-soft-delete-4')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'user-e2e-soft-delete-4')
        .expect(204);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'user-e2e-soft-delete-4')
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property, and does not delete it", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-soft-delete')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .set('x-user-id', 'someone-else')
        .expect(403);

      await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'owner-soft-delete')
        .expect(200);
    });

    it('rejects requests with no x-user-id header', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-soft-delete-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/soft-delete`)
        .expect(401);
    });
  });

  describe('update property', () => {
    it('changes only the sent fields, leaving the rest as-is', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-update')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-update')
        .send({ price: 300000, status: 'negotiating' })
        .expect(200);

      expect(response.body.price).toBe(300000);
      expect(response.body.status).toBe('negotiating');
      expect(response.body.address).toBe(validPayload.address);
      expect(response.body.rooms).toBe(validPayload.rooms);

      const fetched = await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-update')
        .expect(200);

      expect(fetched.body.price).toBe(300000);
      expect(fetched.body.status).toBe('negotiating');
    });

    it('sets the listing URL', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-update-listing-url')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-update-listing-url')
        .send({ listingUrl: 'https://www.seloger.com/annonces/12345' })
        .expect(200);

      expect(response.body.listingUrl).toBe(
        'https://www.seloger.com/annonces/12345',
      );
    });

    it('rejects a patch that would produce an invalid state with 400', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-update-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-update-2')
        .send({ price: -1 })
        .expect(400);
    });

    it('rejects a malformed payload (wrong enum) with 400', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-update-3')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .set('x-user-id', 'user-e2e-update-3')
        .send({ kind: 'castle' })
        .expect(400);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .patch('/properties/does-not-exist')
        .set('x-user-id', 'user-e2e-update-4')
        .send({ price: 1000 })
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property, and does not change it", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-update')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .set('x-user-id', 'someone-else')
        .send({ price: 1 })
        .expect(403);

      const fetched = await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'owner-update')
        .expect(200);

      expect(fetched.body.price).toBe(validPayload.price);
    });

    it('rejects requests with no x-user-id header', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-update-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/properties/${created.body.id}`)
        .send({ price: 1000 })
        .expect(401);
    });
  });

  describe('tags', () => {
    it('adds a tag with a server-assigned id', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-tag')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/tags`)
        .set('x-user-id', 'user-e2e-tag')
        .send({ label: 'Lumineux', sentiment: 'positive' })
        .expect(201);

      expect(response.body.tags).toEqual([
        expect.objectContaining({ label: 'Lumineux', sentiment: 'positive' }),
      ]);
      expect(response.body.tags[0].id).toEqual(expect.any(String));
    });

    it('removes a tag by id', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-tag-2')
        .send(validPayload)
        .expect(201);

      const withTag = await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/tags`)
        .set('x-user-id', 'user-e2e-tag-2')
        .send({ label: 'Bruit', sentiment: 'negative' })
        .expect(201);
      const tagId = withTag.body.tags[0].id;

      const response = await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}/tags/${tagId}`)
        .set('x-user-id', 'user-e2e-tag-2')
        .expect(200);

      expect(response.body.tags).toEqual([]);
    });

    it('removing an unknown tag id is a no-op, not an error', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-tag-3')
        .send(validPayload)
        .expect(201);

      const response = await request(app.getHttpServer())
        .delete(`/properties/${created.body.id}/tags/does-not-exist`)
        .set('x-user-id', 'user-e2e-tag-3')
        .expect(200);

      expect(response.body.tags).toEqual([]);
    });

    it('rejects a malformed payload (wrong enum) with 400', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'user-e2e-tag-4')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/tags`)
        .set('x-user-id', 'user-e2e-tag-4')
        .send({ label: 'Bruit', sentiment: 'neutral' })
        .expect(400);
    });

    it('returns 404 for an unknown property', () => {
      return request(app.getHttpServer())
        .post('/properties/does-not-exist/tags')
        .set('x-user-id', 'user-e2e-tag-5')
        .send({ label: 'Lumineux', sentiment: 'positive' })
        .expect(404);
    });

    it("returns 403 when the caller doesn't own the property, and does not change it", async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-tag')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/tags`)
        .set('x-user-id', 'someone-else')
        .send({ label: 'Lumineux', sentiment: 'positive' })
        .expect(403);

      const fetched = await request(app.getHttpServer())
        .get(`/properties/${created.body.id}`)
        .set('x-user-id', 'owner-tag')
        .expect(200);

      expect(fetched.body.tags).toEqual([]);
    });

    it('rejects requests with no x-user-id header', async () => {
      const created = await request(app.getHttpServer())
        .post('/properties')
        .set('x-user-id', 'owner-tag-2')
        .send(validPayload)
        .expect(201);

      await request(app.getHttpServer())
        .post(`/properties/${created.body.id}/tags`)
        .send({ label: 'Lumineux', sentiment: 'positive' })
        .expect(401);
    });
  });
});
