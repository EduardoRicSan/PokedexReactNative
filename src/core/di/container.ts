import { FetchHttpClient } from '../network/FetchHttpClient';
import { PokemonLocalDataSource } from '../../data/datasources/local/PokemonLocalDataSource';
import { PokemonRemoteDataSource } from '../../data/datasources/remote/PokemonRemoteDataSource';
import { PokemonRepositoryImpl } from '../../data/repositories/PokemonRepositoryImpl';
import { GetPokemonDetailUseCase } from '../../domain/usecases/GetPokemonDetailUseCase';
import { GetPokemonListUseCase } from '../../domain/usecases/GetPokemonListUseCase';

/**
 * Composition root: the *only* place in the app allowed to `new` up a
 * concrete implementation and wire it to an interface. Every other file
 * -- hooks, screens, use cases -- receives already-constructed
 * dependencies through this module.
 *
 * Why a plain object instead of `InversifyJS`/`tsyringe`/a DI framework?
 * The dependency graph here is shallow and fully static (nothing needs
 * to be resolved conditionally at runtime, no scoping per-request), so a
 * decorator-based DI container would add reflection metadata, extra
 * build config (`experimentalDecorators`, `reflect-metadata` polyfill)
 * and a learning curve to solve a problem five lines of manual
 * constructor injection already solve, in line with the brief's
 * "avoid unnecessary complexity" guidance. If the graph grew
 * multi-module with conditional bindings, that would be the point to
 * introduce a real container.
 */
function buildContainer() {
  const httpClient = new FetchHttpClient();
  const remoteDataSource = new PokemonRemoteDataSource(httpClient);
  const localDataSource = new PokemonLocalDataSource();
  const pokemonRepository = new PokemonRepositoryImpl(remoteDataSource, localDataSource);

  return {
    getPokemonListUseCase: new GetPokemonListUseCase(pokemonRepository),
    getPokemonDetailUseCase: new GetPokemonDetailUseCase(pokemonRepository),
  };
}

/** Singleton instance shared across the whole app's lifetime. */
export const container = buildContainer();
