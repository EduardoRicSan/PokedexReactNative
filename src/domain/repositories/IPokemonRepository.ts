import { AppError } from '../errors/AppError';
import { Pokemon } from '../entities/Pokemon';
import { PokemonDetail } from '../entities/PokemonDetail';
import { Result } from '../../core/utils/Result';

/**
 * Port defined by the domain layer (Dependency Inversion Principle: the
 * high-level policy -- the use cases -- owns this contract; the low-level
 * detail -- HTTP + AsyncStorage in `data/repositories/PokemonRepositoryImpl`
 * -- must conform to it, never the other way around).
 *
 * Use cases and hooks depend only on this interface, so the concrete
 * implementation (which talks to PokéAPI and caches to disk) can be
 * replaced by a fake in unit tests with no production code changes.
 */
export interface IPokemonRepository {
  /**
   * Returns a page of Pokémon for the list screen.
   * @param limit  how many entries to fetch
   * @param offset how many entries to skip (drives pagination)
   */
  getPokemonList(limit: number, offset: number): Promise<Result<Pokemon[], AppError>>;

  /** Returns full detail for a single Pokémon, identified by id or name. */
  getPokemonDetail(idOrName: string): Promise<Result<PokemonDetail, AppError>>;
}
