/**
 * Domain entity representing a Pokémon as shown in the list screen.
 *
 * This is a pure business object: it has no knowledge of the network,
 * PokéAPI's JSON shape, or how it will be rendered. That decoupling is
 * what lets us swap the data source (REST, GraphQL, local fixtures for
 * tests) without ever touching this type or any use case that depends on it.
 */
export interface Pokemon {
  readonly id: number;
  readonly name: string;
  readonly imageUrl: string;
}
