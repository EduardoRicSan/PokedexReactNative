import React from 'react';

import { PokemonListScreen } from '../src/presentation/screens/PokemonListScreen';

/**
 * Route files under `app/` are intentionally trivial -- one line of glue
 * between a URL and a screen component. Every actual layout, state and
 * behavior lives in `src/presentation`, which keeps navigation concerns
 * (expo-router) separable from the app's real UI code.
 */
export default function IndexRoute(): React.JSX.Element {
  return <PokemonListScreen />;
}
