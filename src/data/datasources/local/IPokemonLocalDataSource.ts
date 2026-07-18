import { Pokemon } from '../../../domain/entities/Pokemon';
import { PokemonDetail } from '../../../domain/entities/PokemonDetail';

export interface CachedEntry<T> {
  readonly data: T;
  readonly cachedAtMs: number;
}

export interface IPokemonLocalDataSource {
  getCachedList(cacheKey: string): Promise<CachedEntry<Pokemon[]> | null>;
  saveList(cacheKey: string, pokemons: Pokemon[]): Promise<void>;

  getCachedDetail(idOrName: string): Promise<CachedEntry<PokemonDetail> | null>;
  saveDetail(idOrName: string, detail: PokemonDetail): Promise<void>;
}
