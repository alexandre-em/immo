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
});
