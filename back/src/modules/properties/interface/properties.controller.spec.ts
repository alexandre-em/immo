import { FakeFileStorage } from '../../../shared/storage/fake-file-storage';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import { FakePropertiesRepository } from '../application/fake-properties.repository';
import { PropertiesController } from './properties.controller';
import { PropertyResponseMapper } from './property-response.mapper';

describe('PropertiesController', () => {
  it('list awaits responseMapper.toResponse for every property', async () => {
    const repo = new FakePropertiesRepository();
    const created = await new CreatePropertyUseCase(repo).execute({
      userId: 'u1',
      address: '10 rue de Rivoli',
      kind: 'apartment',
      transaction: 'buy',
      price: 350000,
      surface: 45,
      rooms: 2,
    });
    if (!created.ok) throw created.error;

    const listProperties = {
      execute: jest.fn().mockResolvedValue({
        ok: true,
        value: { properties: [created.value.property] },
      }),
    };
    const responseMapper = new PropertyResponseMapper(new FakeFileStorage());

    const controller = new PropertiesController(
      {} as never,
      {} as never,
      listProperties as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      responseMapper,
    );

    const result = await controller.list('u1');
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: created.value.property.id,
      documents: [],
      photos: [],
      tags: [],
    });
  });
});
