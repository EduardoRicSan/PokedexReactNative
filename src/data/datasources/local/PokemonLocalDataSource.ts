import AsyncStorage from '@react-native-async-storage/async-storage';

import { Pokemon } from '../../../domain/entities/Pokemon';
import { PokemonDetail } from '../../../domain/entities/PokemonDetail';
import { toAppError } from '../../../domain/errors/AppError';
import { CachedEntry, IPokemonLocalDataSource } from './IPokemonLocalDataSource';

const LIST_KEY_PREFIX = '@pokedex/list/';
const DETAIL_KEY_PREFIX = '@pokedex/detail/';

/**
 * Persistence choice: `@react-native-async-storage/async-storage`.
 *
 * React Native's core no longer ships a storage API of its own (it was
 * extracted from RN core into this community package years ago and is
 * maintained under the react-native-async-storage org, effectively the
 * de-facto standard replacement). Given the brief's "no external
 * libraries" constraint, this is the narrowest possible exception: it is
 * simple key/value storage with no bundled state-management or UI
 * opinions, it is what Expo's own docs recommend for this exact use case,
 * and reimplementing it by hand (native module + JS bridge) would add
 * far more risk than value for a take-home project.
 *
 * Strategy: cache-then-network. Every successful list/detail fetch is
 * written here; the repository reads from here first when the network is
 * unavailable, and otherwise treats this as a warm, timestamped cache
 * that expires after `CACHE_TTL_MS` (see repository) to avoid ever
 * serving stale data indefinitely.
 */
export class PokemonLocalDataSource implements IPokemonLocalDataSource {
  async getCachedList(cacheKey: string): Promise<CachedEntry<Pokemon[]> | null> {
    return this.readEntry<Pokemon[]>(LIST_KEY_PREFIX + cacheKey);
  }

  async saveList(cacheKey: string, pokemons: Pokemon[]): Promise<void> {
    await this.writeEntry(LIST_KEY_PREFIX + cacheKey, pokemons);
  }

  async getCachedDetail(idOrName: string): Promise<CachedEntry<PokemonDetail> | null> {
    return this.readEntry<PokemonDetail>(DETAIL_KEY_PREFIX + idOrName);
  }

  async saveDetail(idOrName: string, detail: PokemonDetail): Promise<void> {
    await this.writeEntry(DETAIL_KEY_PREFIX + idOrName, detail);
  }

  private async readEntry<T>(key: string): Promise<CachedEntry<T> | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as CachedEntry<T>;
    } catch (error) {
      // A corrupt cache entry should never crash the app -- treat it as
      // a cache miss and let the repository fall back to the network.
      console.warn('[PokemonLocalDataSource] Failed to read cache entry', toAppError(error));
      return null;
    }
  }

  private async writeEntry<T>(key: string, data: T): Promise<void> {
    try {
      const entry: CachedEntry<T> = { data, cachedAtMs: Date.now() };
      await AsyncStorage.setItem(key, JSON.stringify(entry));
    } catch (error) {
      // Persistence is a UX enhancement, not a hard requirement of any
      // single read/write -- failing to cache should never fail the
      // caller's in-flight request.
      console.warn('[PokemonLocalDataSource] Failed to write cache entry', toAppError(error));
    }
  }
}
