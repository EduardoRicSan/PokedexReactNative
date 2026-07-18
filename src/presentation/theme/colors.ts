/**
 * Flat, hand-picked palette instead of a UI-kit theme (no NativeBase,
 * Tamagui, RN Paper, etc.). The brief grants "visual freedom" but a
 * whole component-library dependency is a much bigger surface than a
 * 20-screen app needs -- a plain `StyleSheet` + these tokens gives full
 * control over the look with nothing to learn or override.
 */
export const colors = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceAlt: '#EDEFF3',
  textPrimary: '#1C1D21',
  textSecondary: '#6B6E76',
  textOnDark: '#FFFFFF',
  border: '#E1E3E8',
  accent: '#DC0A2D', // Pokéball red
  danger: '#D64545',
  success: '#3FA34D',
  overlay: 'rgba(28, 29, 33, 0.55)',
} as const;

/**
 * One accent color per elemental type, used for badges, detail-screen
 * headers and stat bars. Values follow the widely recognized community
 * convention for Pokémon type colors (Bulbapedia / Serebii palette) so
 * the result feels immediately familiar rather than arbitrary.
 */
export const typeColors: Record<string, string> = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#6390F0',
  electric: '#F7D02C',
  grass: '#7AC74C',
  ice: '#96D9D6',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#E2BF65',
  flying: '#A98FF3',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#B7B7CE',
  fairy: '#D685AD',
  stellar: '#40B5A5',
  unknown: '#68A090',
};

/** Used when a type name isn't in the map above (should never happen with real PokéAPI data, but keeps `getTypeColor` total). */
const FALLBACK_TYPE_COLOR = '#68A090';

export function getTypeColor(typeName: string): string {
  // Under `noUncheckedIndexedAccess`, indexing into a `Record<string, string>`
  // -- including dot access like `typeColors.unknown`, since it still goes
  // through the index signature -- is typed as `string | undefined`. Falling
  // back to a literal constant (rather than another lookup on the same
  // record) is what actually guarantees a `string` return type here.
  return typeColors[typeName] ?? FALLBACK_TYPE_COLOR;
}
