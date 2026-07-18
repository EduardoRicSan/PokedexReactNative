/**
 * Subset of PokéAPI's `/pokemon/{id}` response -- only the fields this app
 * actually reads. The real payload has dozens more (moves, game indices,
 * held items...); modeling fields we never use would just be noise the
 * mapper has to ignore.
 */
export interface PokemonDetailResponseDTO {
  readonly id: number;
  readonly name: string;
  readonly height: number; // decimetres, per PokéAPI convention
  readonly weight: number; // hectograms, per PokéAPI convention
  readonly base_experience: number | null;
  readonly sprites: {
    readonly front_default: string | null;
    readonly other?: {
      readonly ['official-artwork']?: {
        readonly front_default: string | null;
      };
    };
  };
  readonly types: PokemonTypeSlotDTO[];
  readonly abilities: PokemonAbilitySlotDTO[];
  readonly stats: PokemonStatSlotDTO[];
}

export interface PokemonTypeSlotDTO {
  readonly slot: number;
  readonly type: { readonly name: string };
}

export interface PokemonAbilitySlotDTO {
  readonly is_hidden: boolean;
  readonly ability: { readonly name: string };
}

export interface PokemonStatSlotDTO {
  readonly base_stat: number;
  readonly stat: { readonly name: string };
}
