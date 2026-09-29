import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

jest.setTimeout(60_000);

describe('Credits (e2e)', () => {
  let replSet: MongoMemoryReplSet;
  let app: INestApplication;

  beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    process.env.MONGODB_URI = replSet.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await replSet.stop();
  });

  it('rejects requests with no x-user-id header', () => {
    return request(app.getHttpServer()).get('/credits/balance').expect(401);
  });

  it('starts a new user at a zero balance', () => {
    return request(app.getHttpServer())
      .get('/credits/balance')
      .set('x-user-id', 'user-e2e-1')
      .expect(200)
      .expect({ userId: 'user-e2e-1', balance: 0 });
  });

  it('grants credits, then debits them, reflecting the balance at each step', async () => {
    await request(app.getHttpServer())
      .post('/credits/grant')
      .set('x-user-id', 'user-e2e-2')
      .send({ amount: 30, reason: 'purchase', referenceId: 'pack-30' })
      .expect(201)
      .expect({ userId: 'user-e2e-2', balance: 30 });

    await request(app.getHttpServer())
      .post('/credits/debit')
      .set('x-user-id', 'user-e2e-2')
      .send({ amount: 12, referenceId: 'ai-call-1' })
      .expect(201)
      .expect({ userId: 'user-e2e-2', balance: 18 });

    await request(app.getHttpServer())
      .get('/credits/balance')
      .set('x-user-id', 'user-e2e-2')
      .expect(200)
      .expect({ userId: 'user-e2e-2', balance: 18 });
  });

  it('rejects a debit larger than the balance with 409, and leaves the balance untouched', async () => {
    await request(app.getHttpServer())
      .post('/credits/grant')
      .set('x-user-id', 'user-e2e-3')
      .send({ amount: 5 })
      .expect(201);

    await request(app.getHttpServer())
      .post('/credits/debit')
      .set('x-user-id', 'user-e2e-3')
      .send({ amount: 999 })
      .expect(409);

    await request(app.getHttpServer())
      .get('/credits/balance')
      .set('x-user-id', 'user-e2e-3')
      .expect(200)
      .expect({ userId: 'user-e2e-3', balance: 5 });
  });

  it('rejects an invalid grant payload with 400', () => {
    return request(app.getHttpServer())
      .post('/credits/grant')
      .set('x-user-id', 'user-e2e-4')
      .send({ amount: -5 })
      .expect(400);
  });
});
