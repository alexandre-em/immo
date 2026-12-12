import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';
import { ListPropertiesUseCase } from './list-properties.use-case';

describe('ListPropertiesUseCase', () => {
  it('lists only non-deleted properties owned by the user', async () => {
    const repo = new FakePropertiesRepository();
    const createUseCase = new CreatePropertyUseCase(repo);
    const listUseCase = new ListPropertiesUseCase(repo);

    await createUseCase.execute({
      userId: 'user-1',
      address: '10 rue de la Paix',
      kind: 'apartment',
      transaction: 'buy',
      price: 300000,
      surface: 60,
      rooms: 3,
    });
    await createUseCase.execute({
      userId: 'user-2',
      address: '20 avenue Foch',
      kind: 'house',
      transaction: 'buy',
      price: 500000,
      surface: 110,
      rooms: 5,
    });

    const result = await listUseCase.execute({ userId: 'user-1' });
    expect(result.ok).toBe(true);
    expect(result.value.properties).toHaveLength(1);
    expect(result.value.properties[0].address).toBe('10 rue de la Paix');
  });
});
