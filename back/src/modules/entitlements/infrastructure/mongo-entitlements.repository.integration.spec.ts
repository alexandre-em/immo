import { Connection, Model, createConnection } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { UserEntitlements } from '../domain/entitlement.entity';
import {
  USER_ENTITLEMENTS_MODEL,
  UserEntitlementsDocument,
  UserEntitlementsSchema,
} from './entitlements.schemas';
import { MongoEntitlementsRepository } from './mongo-entitlements.repository';

// No transactions needed here (unlike credits) — grants persist via an
// atomic $addToSet, so a plain standalone instance is enough.
jest.setTimeout(60_000);

describe('MongoEntitlementsRepository (integration)', () => {
  let mongo: MongoMemoryServer;
  let connection: Connection;
  let repository: MongoEntitlementsRepository;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    connection = createConnection(mongo.getUri());
    await connection.asPromise();

    const model: Model<UserEntitlementsDocument> = connection.model(
      USER_ENTITLEMENTS_MODEL,
      UserEntitlementsSchema,
    );

    repository = new MongoEntitlementsRepository(model);
  });

  afterEach(async () => {
    await connection.dropDatabase();
  });

  afterAll(async () => {
    await connection.close();
    await mongo.stop();
  });

  it('persists a granted type and reads it back', async () => {
    const granted = UserEntitlements.empty('u1').grant('ads_removed');
    if (!granted.ok) throw new Error('setup failed');
    await repository.save(granted.value);

    const stored = await repository.getForUser('u1');
    expect(stored.has('ads_removed')).toBe(true);
  });

  it('returns an empty aggregate for a user with no grants', async () => {
    const stored = await repository.getForUser('never-granted');
    expect(stored.grantedTypes).toEqual([]);
  });

  it('saving the same type twice does not duplicate it in storage', async () => {
    const granted = UserEntitlements.empty('u1').grant('ads_removed');
    if (!granted.ok) throw new Error('setup failed');
    await repository.save(granted.value);
    await repository.save(granted.value);

    const stored = await repository.getForUser('u1');
    expect(stored.grantedTypes).toEqual(['ads_removed']);
  });

  it('concurrent saves for the same user both land without losing either', async () => {
    // Simulates two retried grant calls racing each other — $addToSet must
    // make this safe without a transaction.
    const granted = UserEntitlements.empty('u2').grant('ads_removed');
    if (!granted.ok) throw new Error('setup failed');

    await Promise.all([
      repository.save(granted.value),
      repository.save(granted.value),
    ]);

    const stored = await repository.getForUser('u2');
    expect(stored.grantedTypes).toEqual(['ads_removed']);
  });
});
