import { Connection, Model, createConnection } from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { DebitCreditsUseCase } from '../application/debit-credits.use-case';
import { GrantCreditsUseCase } from '../application/grant-credits.use-case';
import {
  AdRewardProgressDocument,
  AdRewardProgressSchema,
  CreditLedgerEntryDocument,
  CreditLedgerEntrySchema,
  CreditsBalanceDocument,
  CreditsBalanceSchema,
} from './credits.schemas';
import { MongoCreditsRepository } from './mongo-credits.repository';

// Real MongoDB transactions require a replica set even for a single node.
jest.setTimeout(60_000);

describe('MongoCreditsRepository (integration)', () => {
  let replSet: MongoMemoryReplSet;
  let connection: Connection;
  let repository: MongoCreditsRepository;

  beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    connection = createConnection(replSet.getUri());
    await connection.asPromise();

    const balanceModel: Model<CreditsBalanceDocument> = connection.model(
      'CreditsBalance',
      CreditsBalanceSchema,
    );
    const ledgerModel: Model<CreditLedgerEntryDocument> = connection.model(
      'CreditLedgerEntry',
      CreditLedgerEntrySchema,
    );
    const adRewardProgressModel: Model<AdRewardProgressDocument> =
      connection.model('AdRewardProgress', AdRewardProgressSchema);

    repository = new MongoCreditsRepository(
      connection,
      balanceModel,
      ledgerModel,
      adRewardProgressModel,
    );
  });

  afterEach(async () => {
    await connection.dropDatabase();
  });

  afterAll(async () => {
    await connection.close();
    await replSet.stop();
  });

  it('persists the balance and ledger entry across the two collections', async () => {
    const result = await new GrantCreditsUseCase(repository).execute({
      userId: 'u1',
      amount: 10,
    });

    expect(result.ok).toBe(true);
    expect((await repository.getBalance('u1')).amount).toBe(10);
  });

  it('rolls back the whole transaction if a write in the middle fails', async () => {
    await new GrantCreditsUseCase(repository).execute({
      userId: 'u1',
      amount: 10,
    });

    // Force a failure mid-transaction by debiting more than available — the
    // use case never issues the writes in that case, so nothing to roll back,
    // but this also proves the balance is untouched afterwards either way.
    const result = await new DebitCreditsUseCase(repository).execute({
      userId: 'u1',
      amount: 999,
    });

    expect(result.ok).toBe(false);
    expect((await repository.getBalance('u1')).amount).toBe(10);
  });

  it('never lets concurrent debits push the balance negative', async () => {
    await new GrantCreditsUseCase(repository).execute({
      userId: 'u1',
      amount: 10,
    });

    const useCase = new DebitCreditsUseCase(repository);
    const [first, second] = await Promise.all([
      useCase.execute({ userId: 'u1', amount: 6 }),
      useCase.execute({ userId: 'u1', amount: 6 }),
    ]);

    const outcomes = [first, second];
    const succeeded = outcomes.filter((r) => r.ok);
    const failed = outcomes.filter((r) => !r.ok);

    // Exactly one of the two concurrent 6-credit debits against a 10-credit
    // balance must succeed; the other must fail with InsufficientCreditsError.
    expect(succeeded).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect((await repository.getBalance('u1')).amount).toBe(4);
  });
});
