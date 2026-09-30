import { Connection, Model, createConnection } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import {
  PROPERTY_MODEL,
  PropertyDocument,
  PropertySchema,
} from './properties.schemas';
import { MongoPropertiesRepository } from './mongo-properties.repository';

jest.setTimeout(60_000);

describe('MongoPropertiesRepository (integration)', () => {
  let mongod: MongoMemoryServer;
  let connection: Connection;
  let repository: MongoPropertiesRepository;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    connection = createConnection(mongod.getUri());
    await connection.asPromise();

    const propertyModel: Model<PropertyDocument> = connection.model(
      PROPERTY_MODEL,
      PropertySchema,
    );

    repository = new MongoPropertiesRepository(propertyModel);
  });

  afterEach(async () => {
    await connection.dropDatabase();
  });

  afterAll(async () => {
    await connection.close();
    await mongod.stop();
  });

  it('persists a property with the server-assigned defaults intact', async () => {
    const result = await new CreatePropertyUseCase(repository).execute({
      userId: 'u1',
      address: '12 rue des Lilas, Lyon 6e',
      kind: 'apartment',
      transaction: 'buy',
      price: 285000,
      surface: 62,
      rooms: 3,
    });

    expect(result.ok).toBe(true);
    expect(await repository.countByOwner('u1')).toBe(1);
  });

  it('scopes the manualRank count strictly per owner', async () => {
    await new CreatePropertyUseCase(repository).execute({
      userId: 'u1',
      address: 'a',
      kind: 'apartment',
      transaction: 'buy',
      price: 1,
      surface: 1,
      rooms: 1,
    });
    await new CreatePropertyUseCase(repository).execute({
      userId: 'u1',
      address: 'b',
      kind: 'apartment',
      transaction: 'buy',
      price: 1,
      surface: 1,
      rooms: 1,
    });

    const forOtherUser = await new CreatePropertyUseCase(repository).execute({
      userId: 'u2',
      address: 'c',
      kind: 'house',
      transaction: 'rent',
      price: 1,
      surface: 1,
      rooms: 1,
    });

    expect(forOtherUser.ok && forOtherUser.value.property.manualRank).toBe(0);
    expect(await repository.countByOwner('u1')).toBe(2);
    expect(await repository.countByOwner('u2')).toBe(1);
  });

  describe('findById', () => {
    it('returns null for an id that does not exist', async () => {
      expect(await repository.findById('does-not-exist')).toBeNull();
    });

    it('round-trips a saved property, including a document update', async () => {
      const created = await new CreatePropertyUseCase(repository).execute({
        userId: 'u1',
        address: '12 rue des Lilas, Lyon 6e',
        kind: 'apartment',
        transaction: 'buy',
        price: 285000,
        surface: 62,
        rooms: 3,
      });
      if (!created.ok) throw created.error;

      const withDoc = created.value.property.withDocumentReceived({
        id: 'doc1',
        category: 'energy',
        label: 'DPE',
        fileKey: 'k',
        fileUrl: 'u',
      });
      await repository.save(withDoc);

      const reloaded = await repository.findById(created.value.property.id);

      expect(reloaded).not.toBeNull();
      expect(reloaded?.documents).toEqual([
        {
          id: 'doc1',
          category: 'energy',
          label: 'DPE',
          status: 'received',
          fileKey: 'k',
          fileUrl: 'u',
        },
      ]);
    });

    it('round-trips the listing URL', async () => {
      const created = await new CreatePropertyUseCase(repository).execute({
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

      const reloaded = await repository.findById(created.value.property.id);

      expect(reloaded?.listingUrl).toBe(
        'https://www.seloger.com/annonces/12345',
      );
    });
  });

  describe('soft-deleted properties', () => {
    it('is excluded from findById but still reachable via findByIdIncludingDeleted', async () => {
      const created = await new CreatePropertyUseCase(repository).execute({
        userId: 'u1',
        address: '12 rue des Lilas, Lyon 6e',
        kind: 'apartment',
        transaction: 'buy',
        price: 285000,
        surface: 62,
        rooms: 3,
      });
      if (!created.ok) throw created.error;

      await repository.save(created.value.property.withSoftDeleted());

      expect(await repository.findById(created.value.property.id)).toBeNull();
      const stillThere = await repository.findByIdIncludingDeleted(
        created.value.property.id,
      );
      expect(stillThere).not.toBeNull();
      expect(stillThere?.deletedAt).toBeInstanceOf(Date);
    });
  });

  describe('deleteById', () => {
    it('removes the row so a subsequent findById returns null', async () => {
      const created = await new CreatePropertyUseCase(repository).execute({
        userId: 'u1',
        address: '12 rue des Lilas, Lyon 6e',
        kind: 'apartment',
        transaction: 'buy',
        price: 285000,
        surface: 62,
        rooms: 3,
      });
      if (!created.ok) throw created.error;

      await repository.deleteById(created.value.property.id);

      expect(await repository.findById(created.value.property.id)).toBeNull();
    });

    it('is a no-op for an id that does not exist', async () => {
      await expect(
        repository.deleteById('does-not-exist'),
      ).resolves.toBeUndefined();
    });
  });
});
