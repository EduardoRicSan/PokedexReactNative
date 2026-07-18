import { AppError } from '../errors/AppError';
import { IPokemonRepository } from '../repositories/IPokemonRepository';
import { PokemonDetail } from '../entities/PokemonDetail';
import { Result } from '../../core/utils/Result';
import { failure } from '../../core/utils/Result';

export class GetPokemonDetailUseCase {
  constructor(private readonly repository: IPokemonRepository) {}

  execute(idOrName: string): Promise<Result<PokemonDetail, AppError>> {
    const normalized = idOrName.trim().toLowerCase();

    if (normalized.length === 0) {
      return Promise.resolve(
        failure({ kind: 'notFound', message: 'No Pokémon identifier was provided.' }),
      );
    }

    return this.repository.getPokemonDetail(normalized);
  }
}
