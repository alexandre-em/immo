import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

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

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();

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
});
