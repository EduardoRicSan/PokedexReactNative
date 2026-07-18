import { AppError } from '../../../src/domain/errors/AppError';
import { GetPokemonDetailUseCase } from '../../../src/domain/usecases/GetPokemonDetailUseCase';
import { IPokemonRepository } from '../../../src/domain/repositories/IPokemonRepository';
import { Pokemon } from '../../../src/domain/entities/Pokemon';
import { PokemonDetail, PokemonTypeName } from '../../../src/domain/entities/PokemonDetail';
import { Result, success } from '../../../src/core/utils/Result';

class FakePokemonRepository implements IPokemonRepository {
  public receivedId: string | null = null;

  async getPokemonList(_limit: number, _offset: number): Promise<Result<Pokemon[], AppError>> {
    throw new Error('not used in this test');
  }

  async getPokemonDetail(idOrName: string): Promise<Result<PokemonDetail, AppError>> {
    this.receivedId = idOrName;
    const types: PokemonTypeName[] = ['electric'];
    return success({
      id: 25,
      name: 'Pikachu',
      imageUrl: 'https://example.com/25.png',
      types,
      abilities: [],
      stats: [],
      heightInMeters: 0.4,
      weightInKilograms: 6,
      baseExperience: 112,
    });
  }
}

describe('GetPokemonDetailUseCase', () => {
  it('normalizes the identifier before delegating to the repository', async () => {
    const repository = new FakePokemonRepository();
    const useCase = new GetPokemonDetailUseCase(repository);

    await useCase.execute('  PIKACHU  ');

    expect(repository.receivedId).toBe('pikachu');
  });

  it('short-circuits with a notFound error for a blank identifier, without calling the repository', async () => {
    const repository = new FakePokemonRepository();
    const useCase = new GetPokemonDetailUseCase(repository);

    const result = await useCase.execute('   ');

    expect(repository.receivedId).toBeNull();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.kind).toBe('notFound');
    }
  });
});
