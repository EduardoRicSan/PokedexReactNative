import { AppError } from '../../../src/domain/errors/AppError';
import { GetPokemonListUseCase } from '../../../src/domain/usecases/GetPokemonListUseCase';
import { IPokemonRepository } from '../../../src/domain/repositories/IPokemonRepository';
import { Pokemon } from '../../../src/domain/entities/Pokemon';
import { PokemonDetail } from '../../../src/domain/entities/PokemonDetail';
import { Result, success } from '../../../src/core/utils/Result';

/**
 * A hand-written fake implementing the domain port -- this is the whole
 * payoff of depending on `IPokemonRepository` instead of a concrete
 * class: the use case can be tested with zero network, zero AsyncStorage,
 * and zero mocking framework.
 */
class FakePokemonRepository implements IPokemonRepository {
  public receivedArgs: { limit: number; offset: number } | null = null;

  async getPokemonList(limit: number, offset: number): Promise<Result<Pokemon[], AppError>> {
    this.receivedArgs = { limit, offset };
    const items: Pokemon[] = [{ id: 1, name: 'Bulbasaur', imageUrl: 'https://example.com/1.png' }];
    return success(items);
  }

  async getPokemonDetail(_idOrName: string): Promise<Result<PokemonDetail, AppError>> {
    throw new Error('not used in this test');
  }
}

describe('GetPokemonListUseCase', () => {
  it('forwards a valid limit and offset to the repository', async () => {
    const repository = new FakePokemonRepository();
    const useCase = new GetPokemonListUseCase(repository);

    const result = await useCase.execute(20, 0);

    expect(repository.receivedArgs).toEqual({ limit: 20, offset: 0 });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toHaveLength(1);
      // Safe: this array always has exactly one item, from the fake above.
      expect(result.value[0]!.name).toBe('Bulbasaur');
    }
  });

  it('clamps an out-of-range limit into the 1-100 window', async () => {
    const repository = new FakePokemonRepository();
    const useCase = new GetPokemonListUseCase(repository);

    await useCase.execute(500, -10);

    expect(repository.receivedArgs).toEqual({ limit: 100, offset: 0 });
  });
});
