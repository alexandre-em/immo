import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

jest.setTimeout(60_000);

describe('Entitlements (e2e)', () => {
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
    return request(app.getHttpServer()).get('/entitlements').expect(401);
  });

  it('starts a new user with no granted types', () => {
    return request(app.getHttpServer())
      .get('/entitlements')
      .set('x-user-id', 'user-e2e-1')
      .expect(200)
      .expect({ userId: 'user-e2e-1', types: [] });
  });

  it('grants ads_removed and reflects it on a subsequent get', async () => {
    await request(app.getHttpServer())
      .post('/entitlements/grant')
      .set('x-user-id', 'user-e2e-2')
      .send({ type: 'ads_removed' })
      .expect(201)
      .expect({ userId: 'user-e2e-2', types: ['ads_removed'] });

    await request(app.getHttpServer())
      .get('/entitlements')
      .set('x-user-id', 'user-e2e-2')
      .expect(200)
      .expect({ userId: 'user-e2e-2', types: ['ads_removed'] });
  });

  it('granting the same type twice is idempotent, not an error', async () => {
    await request(app.getHttpServer())
      .post('/entitlements/grant')
      .set('x-user-id', 'user-e2e-3')
      .send({ type: 'ads_removed' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/entitlements/grant')
      .set('x-user-id', 'user-e2e-3')
      .send({ type: 'ads_removed' })
      .expect(201)
      .expect({ userId: 'user-e2e-3', types: ['ads_removed'] });
  });

  it('rejects an unknown entitlement type with 400', () => {
    return request(app.getHttpServer())
      .post('/entitlements/grant')
      .set('x-user-id', 'user-e2e-4')
      .send({ type: 'not_a_real_type' })
      .expect(400);
  });
});
