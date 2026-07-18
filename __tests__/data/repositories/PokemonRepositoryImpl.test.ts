import { PokemonRepositoryImpl } from '../../../src/data/repositories/PokemonRepositoryImpl';
import { IPokemonRemoteDataSource } from '../../../src/data/datasources/remote/IPokemonRemoteDataSource';
import { IPokemonLocalDataSource, CachedEntry } from '../../../src/data/datasources/local/IPokemonLocalDataSource';
import { Pokemon } from '../../../src/domain/entities/Pokemon';
import { PokemonListResponseDTO } from '../../../src/data/dto/PokemonListDTO';

function buildListResponse(): PokemonListResponseDTO {
  return {
    count: 1,
    next: null,
    previous: null,
    results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }],
  };
}

describe('PokemonRepositoryImpl.getPokemonList', () => {
  it('returns mapped data and writes it to the local cache on a successful fetch', async () => {
    const remote: IPokemonRemoteDataSource = {
      fetchPokemonList: jest.fn().mockResolvedValue(buildListResponse()),
      fetchPokemonDetail: jest.fn(),
    };
    const saveList = jest.fn().mockResolvedValue(undefined);
    const local: IPokemonLocalDataSource = {
      getCachedList: jest.fn().mockResolvedValue(null),
      saveList,
      getCachedDetail: jest.fn(),
      saveDetail: jest.fn(),
    };

    const repository = new PokemonRepositoryImpl(remote, local);
    const result = await repository.getPokemonList(20, 0);

    expect(result.ok).toBe(true);
    if (result.ok) {
      // Safe: this list always has exactly one item, from `buildListResponse()` above.
      expect(result.value[0]!.name).toBe('Bulbasaur');
    }
    expect(saveList).toHaveBeenCalledWith('20-0', expect.any(Array));
  });

  it('falls back to the local cache when the network call rejects', async () => {
    const cachedPokemon: Pokemon[] = [{ id: 1, name: 'Bulbasaur', imageUrl: 'cached.png' }];
    const cachedEntry: CachedEntry<Pokemon[]> = { data: cachedPokemon, cachedAtMs: Date.now() };

    const remote: IPokemonRemoteDataSource = {
      fetchPokemonList: jest.fn().mockRejectedValue(new Error('offline')),
      fetchPokemonDetail: jest.fn(),
    };
    const local: IPokemonLocalDataSource = {
      getCachedList: jest.fn().mockResolvedValue(cachedEntry),
      saveList: jest.fn(),
      getCachedDetail: jest.fn(),
      saveDetail: jest.fn(),
    };

    const repository = new PokemonRepositoryImpl(remote, local);
    const result = await repository.getPokemonList(20, 0);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(cachedPokemon);
    }
  });

  it('surfaces a typed error when the network fails and there is no cache', async () => {
    const remote: IPokemonRemoteDataSource = {
      fetchPokemonList: jest.fn().mockRejectedValue(new Error('offline')),
      fetchPokemonDetail: jest.fn(),
    };
    const local: IPokemonLocalDataSource = {
      getCachedList: jest.fn().mockResolvedValue(null),
      saveList: jest.fn(),
      getCachedDetail: jest.fn(),
      saveDetail: jest.fn(),
    };

    const repository = new PokemonRepositoryImpl(remote, local);
    const result = await repository.getPokemonList(20, 0);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.kind).toBe('unknown');
    }
  });
});
