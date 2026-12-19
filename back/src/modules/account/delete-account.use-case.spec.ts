import { CreatePropertyUseCase } from '../properties/application/create-property.use-case';
import { FakePropertiesRepository } from '../properties/application/fake-properties.repository';
import { DeleteAccountUseCase } from './delete-account.use-case';

describe('DeleteAccountUseCase', () => {
  it('deletes all properties owned by the user and leaves others intact', async () => {
    const repo = new FakePropertiesRepository();
    const createUseCase = new CreatePropertyUseCase(repo);
    const deleteAccountUseCase = new DeleteAccountUseCase(repo);

    await createUseCase.execute({
      userId: 'user-del',
      address: '10 rue A',
      kind: 'apartment',
      transaction: 'buy',
      price: 200000,
      surface: 45,
      rooms: 2,
    });
    await createUseCase.execute({
      userId: 'user-keep',
      address: '20 rue B',
      kind: 'house',
      transaction: 'buy',
      price: 400000,
      surface: 90,
      rooms: 4,
    });

    const result = await deleteAccountUseCase.execute('user-del');
    expect(result).toEqual({ deletedPropertiesCount: 1 });
    expect(await repo.findByUserId('user-del')).toHaveLength(0);
    expect(await repo.findByUserId('user-keep')).toHaveLength(1);
  });
});
