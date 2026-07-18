/**
 * Enumerates every elemental type PokéAPI can return. Kept as a union of
 * string literals (instead of a TS `enum`) so it stays a plain, structurally
 * comparable string at runtime -- easier to use as a lookup key for the
 * theme color map and to serialize into AsyncStorage without a mapping step.
 */
export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy'
  | 'stellar'
  | 'unknown';

export interface PokemonStat {
  readonly name: string;
  readonly baseValue: number;
  /** Value on a 0-100 scale, precomputed for progress-bar rendering. */
  readonly percentage: number;
}

export interface PokemonAbility {
  readonly name: string;
  readonly isHidden: boolean;
}

/**
 * Domain entity representing the full detail of a single Pokémon.
 *
 * Physical measurements are normalized to metric units (kg / m) here,
 * in the mapper, rather than in the UI -- so every consumer of this
 * entity (screen, widget, future export feature) sees the same units
 * without re-deriving them.
 */
export interface PokemonDetail {
  readonly id: number;
  readonly name: string;
  readonly imageUrl: string;
  readonly types: PokemonTypeName[];
  readonly abilities: PokemonAbility[];
  readonly stats: PokemonStat[];
  readonly heightInMeters: number;
  readonly weightInKilograms: number;
  readonly baseExperience: number;
}
