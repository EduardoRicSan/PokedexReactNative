/**
 * Data Transfer Objects mirror PokéAPI's raw JSON *exactly* -- field names,
 * nesting, everything. They intentionally leak API vocabulary (`base_stat`,
 * snake_case, nested `{ pokemon: { name } }` wrappers) because their only
 * job is "type what the wire sends us". Translating that shape into our
 * clean domain entities is the mapper's job, not this file's -- keeping
 * that translation in one seam is what lets PokéAPI change its JSON
 * without touching a single domain type or React component.
 */
export interface PokemonListResponseDTO {
  readonly count: number;
  readonly next: string | null;
  readonly previous: string | null;
  readonly results: PokemonListItemDTO[];
}

export interface PokemonListItemDTO {
  readonly name: string;
  /** e.g. "https://pokeapi.co/api/v2/pokemon/25/" -- the trailing segment is the id. */
  readonly url: string;
}
