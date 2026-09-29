import { InvalidPropertyFieldError } from '../domain/properties.errors';
import { CreatePropertyUseCase } from './create-property.use-case';
import { FakePropertiesRepository } from './fake-properties.repository';

function validInput() {
  return {
    userId: 'u1',
    address: '12 rue des Lilas, Lyon 6e',
    kind: 'apartment' as const,
    transaction: 'buy' as const,
    price: 285000,
    surface: 62,
    rooms: 3,
  };
}

describe('CreatePropertyUseCase', () => {
  it('creates and persists a property owned by the given user', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new CreatePropertyUseCase(repo);

    const result = await useCase.execute(validInput());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.property.userId).toBe('u1');
    expect(result.value.property.address).toBe('12 rue des Lilas, Lyon 6e');
    expect(repo.saved).toHaveLength(1);
    expect(repo.saved[0]).toBe(result.value.property);
  });

  it("assigns manualRank at the end of the owner's existing properties", async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new CreatePropertyUseCase(repo);

    const first = await useCase.execute(validInput());
    const second = await useCase.execute(validInput());

    expect(first.ok && first.value.property.manualRank).toBe(0);
    expect(second.ok && second.value.property.manualRank).toBe(1);
  });

  it("does not let one user's count affect another user's rank", async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new CreatePropertyUseCase(repo);

    await useCase.execute(validInput());
    const otherUser = await useCase.execute({ ...validInput(), userId: 'u2' });

    expect(otherUser.ok && otherUser.value.property.manualRank).toBe(0);
  });

  it('fails cleanly and saves nothing for invalid input', async () => {
    const repo = new FakePropertiesRepository();
    const useCase = new CreatePropertyUseCase(repo);

    const result = await useCase.execute({ ...validInput(), price: -1 });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toBeInstanceOf(InvalidPropertyFieldError);
    expect(repo.saved).toHaveLength(0);
  });
});
