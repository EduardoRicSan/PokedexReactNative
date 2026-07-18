export const POKE_API_BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * PokéAPI's list endpoint doesn't return sprite URLs, only a `url` we'd
 * have to fetch to get the artwork -- which would mean 20 extra network
 * calls just to paint the list screen. Its GitHub-hosted sprite CDN uses
 * the Pokémon's numeric id as the filename, and that id is the last path
 * segment of the `url` PokéAPI already gives us, so we can build the
 * image URL for free, with zero extra requests.
 */
export const POKE_SPRITE_BASE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

export const DEFAULT_PAGE_SIZE = 20;

/** How long a cached response is considered fresh before we prefer a refetch. */
export const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours
