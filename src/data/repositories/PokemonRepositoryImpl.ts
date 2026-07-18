import { CACHE_TTL_MS } from '../../core/constants/api';
import { failure, Result, success } from '../../core/utils/Result';
import { AppError, toAppError } from '../../domain/errors/AppError';
import { Pokemon } from '../../domain/entities/Pokemon';
import { PokemonDetail } from '../../domain/entities/PokemonDetail';
import { IPokemonRepository } from '../../domain/repositories/IPokemonRepository';
import { IPokemonLocalDataSource } from '../datasources/local/IPokemonLocalDataSource';
import { IPokemonRemoteDataSource } from '../datasources/remote/IPokemonRemoteDataSource';
import { PokemonMapper } from '../mappers/PokemonMapper';

/**
 * Concrete adapter for the `IPokemonRepository` port.
 *
 * Strategy ("justify briefly the persistence strategy used", per the
 * brief): network-first, cache-as-fallback-and-offline-support.
 *  - On every successful network call, the mapped result is written to
 *    AsyncStorage with a timestamp.
 *  - If the network call fails for any reason (offline, timeout, 5xx),
 *    we fall back to whatever is cached, regardless of its age -- stale
 *    data the user has already seen is strictly better than a blank
 *    error screen for a read-heavy, mostly-static catalog like this one.
 *  - `CACHE_TTL_MS` is used only to decide whether a *successful* network
 *    round-trip is worth doing eagerly again later (a hook-level concern,
 *    not enforced here) -- this repository never refuses to serve cache
 *    just because it's "expired"; expired-but-present is still the best
 *    available data when offline.
 *
 * This class is the only place in the app that has both a network
 * dependency and a storage dependency in scope, which is exactly what
 * "don't couple the visual layer to the network implementation" is
 * protecting: `PokemonListScreen` never needs to know a cache exists.
 */
export class PokemonRepositoryImpl implements IPokemonRepository {
  constructor(
    private readonly remote: IPokemonRemoteDataSource,
    private readonly local: IPokemonLocalDataSource,
  ) {}

  async getPokemonList(limit: number, offset: number): Promise<Result<Pokemon[], AppError>> {
    const cacheKey = `${limit}-${offset}`;

    try {
      const dto = await this.remote.fetchPokemonList(limit, offset);
      const pokemons = dto.results.map(PokemonMapper.toEntityFromListItem);
      await this.local.saveList(cacheKey, pokemons);
      return success(pokemons);
    } catch (error) {
      const cached = await this.local.getCachedList(cacheKey);
      if (cached) {
        return success(cached.data);
      }
      return failure(toAppError(error));
    }
  }

  async getPokemonDetail(idOrName: string): Promise<Result<PokemonDetail, AppError>> {
    try {
      const dto = await this.remote.fetchPokemonDetail(idOrName);
      const detail = PokemonMapper.toDetailEntity(dto);
      await this.local.saveDetail(idOrName, detail);
      return success(detail);
    } catch (error) {
      const cached = await this.local.getCachedDetail(idOrName);
      if (cached) {
        return success(cached.data);
      }
      return failure(toAppError(error));
    }
  }
}

/** Exposed for hooks that want to decide "is this cache fresh enough to skip a refetch?". */
export function isCacheFresh(cachedAtMs: number): boolean {
  return Date.now() - cachedAtMs < CACHE_TTL_MS;
}
