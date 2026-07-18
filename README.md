# Pokédex Challenge

A React Native (Expo) Pokédex built around Clean Architecture, SOLID and a
deliberately small dependency footprint. Lists the first generation of
Pokémon from [PokéAPI](https://pokeapi.co), with a detail screen, offline
caching, pagination, and pull-to-refresh.

## Preview

![React Native App iOS & Android](assets/pokedexRN.gif)


## Getting started

**Requirements:** Node **22.13+** (LTS "Jod" or newer — react-native
0.86 and the current testing-library both require it; Node 18/20.0-20.19
will fail to install), npm, and either Expo Go on a physical device or
an Android/iOS simulator.

```bash
npm install
npm start          # opens the Expo dev tools / QR code
npm run android    # or: npm run ios / npm run web
```

Run the test suite:

```bash
npm test              # unit tests
npm run test:coverage # with coverage report
```

Lint and type-check:

```bash
npm run lint
npm run typecheck
```

No `.env` or API key is required — PokéAPI is public and unauthenticated.

### Si `npm install` da un error `ERESOLVE`

Las versiones de las librerías de Expo se mueven rápido y un
`package.json` fijado a mano puede quedar desalineado con lo último
publicado. Si ves un error de conflicto de dependencias:

```bash
# 1. Actualiza npm si tienes una versión vieja (recomendado, no obligatorio)
npm install -g npm@latest

# 2. Deja que Expo resuelva las versiones compatibles entre sí por ti —
#    es la forma oficial y más confiable de arreglarlo, mejor que
#    fijar versiones a mano:
npx expo install --fix

# 3. Si aun así hay conflicto de peer dependencies, --legacy-peer-deps
#    es un fallback seguro para este proyecto (sin nativos custom):
npm install --legacy-peer-deps
```

`npx expo install --fix` lee el SDK de Expo que estás usando y reescribe
`package.json` con la combinación de versiones que el propio equipo de
Expo garantiza que son compatibles entre sí — más confiable que
cualquier versión fijada a mano, porque Expo publica actualizaciones de
compatibilidad constantemente.

---

## A note on the brief's requirements

Section 7 of the assessment asks for **zero external libraries** ("only
what React Native and JavaScript provide"), while section 8 explicitly
grants **freedom to choose libraries as long as the choice is justified**.
Given the explicit instruction to build this with **Expo** — which is
itself a framework, not raw React Native — those two requirements are in
tension, so I resolved it in favor of section 8: every dependency below is
deliberately minimal and justified, and I avoided anything that isn't
either (a) part of the Expo/RN framework surface itself, or (b) a
de-facto-standard, single-purpose utility with no real "vanilla"
equivalent. See [Libraries used](#libraries-used) for the reasoning
behind each one.

---

## Architecture

The project follows **Clean Architecture** with three concentric layers,
each only depending inward:

```
src/
├── domain/            # Pure business logic. Zero framework/IO dependencies.
│   ├── entities/       Pokemon, PokemonDetail, PokemonStat, PokemonAbility...
│   ├── repositories/    IPokemonRepository — the port the domain owns
│   ├── usecases/        GetPokemonListUseCase, GetPokemonDetailUseCase
│   └── errors/           AppError — a typed, discriminated-union error model
│
├── data/               # Implements the domain's ports.
│   ├── dto/              Types mirroring PokéAPI's raw JSON shape
│   ├── datasources/
│   │   ├── remote/        PokemonRemoteDataSource (HTTP calls)
│   │   └── local/          PokemonLocalDataSource (AsyncStorage cache)
│   ├── mappers/           PokemonMapper — the *only* DTO → entity seam
│   └── repositories/      PokemonRepositoryImpl — orchestrates remote + cache
│
├── presentation/       # UI. Depends on domain only, never on data/ directly.
│   ├── screens/           PokemonListScreen, PokemonDetailScreen
│   ├── components/        PokemonCard, StatBar, ErrorView, ListSkeleton...
│   ├── hooks/              usePokemonList, usePokemonDetail — the view-models
│   └── theme/              colors, spacing, typography design tokens
│
└── core/               # Cross-cutting infrastructure shared by all layers.
    ├── network/          IHttpClient / FetchHttpClient
    ├── di/                container.ts — the composition root
    ├── utils/              Result<T, E> — explicit success/failure type
    └── constants/          API URLs, page size, cache TTL

app/                   # expo-router file-based routes (thin glue only)
├── _layout.tsx          Stack navigator + global providers
├── index.tsx             -> PokemonListScreen
└── pokemon/[id].tsx      -> PokemonDetailScreen

__tests__/             # Mirrors src/, unit tests for domain + data layers
```

### Dependency rule

`presentation → domain ← data`. Both outer layers depend on `domain`'s
interfaces (`IPokemonRepository`, entities); `domain` never imports from
either. This is Dependency Inversion in practice: `PokemonRepositoryImpl`
(data) *implements* `IPokemonRepository` (domain), so business rules and
use cases can be unit-tested with an in-memory fake repository and never
touch React Native, `fetch`, or `AsyncStorage` — see `__tests__/domain`.

### Where SOLID shows up concretely

- **S**RP — each use case does exactly one thing (`GetPokemonListUseCase`
  only clamps pagination bounds and delegates); each mapper method only
  translates one DTO shape; each hook only owns one screen's state.
- **O**CP — `IPokemonRepository` can gain a new implementation (e.g. a
  GraphQL-backed one) without modifying the use cases or screens that
  depend on the interface.
- **L**SP — any `IHttpClient`/`IPokemonRemoteDataSource`/
  `IPokemonLocalDataSource` implementation is interchangeable wherever
  the interface is expected (used directly by the test fakes).
- **I**SP — interfaces are narrow and purpose-built (`IHttpClient` is a
  single `get()` method; the local/remote data source interfaces expose
  only the two operations the repository actually needs) rather than one
  fat "PokemonService" interface.
- **D**IP — high-level modules (use cases) depend on abstractions
  (`IPokemonRepository`) owned by the domain layer; low-level modules
  (HTTP, AsyncStorage) implement those abstractions. Wiring happens once,
  in `core/di/container.ts` (the composition root) — no file outside it
  ever does `new PokemonRepositoryImpl(...)`.

### Persistence strategy

**Network-first, cache-as-fallback.** Every successful call to PokéAPI is
mapped to a domain entity and written to `AsyncStorage` with a timestamp.
If the network call fails for any reason (offline, timeout, 5xx), the
repository serves whatever is cached — regardless of its age — rather
than surfacing an error, since stale-but-familiar data beats a blank
error screen for a mostly-static catalog like this one. An error is only
returned when there is truly no cache to fall back to. This gives partial
offline support: once a device has opened the list and a few detail
screens, those same screens keep working with no connection.

### Error handling

`AppError` is a discriminated union (`network | notFound | timeout |
parsing | storage | unknown`) rather than a generic `Error`, so it
survives being passed through `Promise` chains with full type
information. `ErrorView` maps each `kind` to specific, user-friendly copy
in one place, so every screen gets consistent messaging for free.

`Result<T, E>` (in `core/utils/Result.ts`) is used instead of throwing
across layer boundaries — it keeps failure an explicit, typed return
value that TypeScript forces callers to check (`if (!result.ok) { ... }`)
instead of an implicit control-flow exception that's easy to forget to
catch.

---

## Libraries used

Kept intentionally small. Every entry here was chosen over "roll it by
hand" or a heavier alternative, with the reasoning inline:

| Library | Why |
|---|---|
| **expo** (SDK 57) | Explicitly requested; current stable SDK at time of writing. |
| **expo-router** | Expo's own first-party, file-based navigation solution since SDK 50 — effectively "what Expo provides" for navigation today, the same way `react-navigation` used to require manual setup. Gives typed routes and deep linking with no extra config. |
| **react-native-safe-area-context** / **react-native-screens** | Peer dependencies required by `expo-router`/`Stack` itself — not an independent choice, part of the navigation stack. |
| **@react-native-async-storage/async-storage** | React Native's core no longer ships any persistence API (it was extracted into this community package years ago and is the de-facto standard replacement, recommended directly by Expo's docs). Used purely as key-value storage — no ORM, no schema, no extra abstraction bundled in. |
| **expo-status-bar** | Ships with every Expo template; trivial status-bar styling helper. |
| **typescript** | Explicitly required by the brief. Deliberately pinned to the `5.9.x` line rather than the brand-new TypeScript 7 (a from-scratch Go-based compiler, released days before this was written) — letting the ecosystem (`typescript-eslint`, editor tooling) catch up first is the safer call for a codebase meant to be handed off, not a place to be the first adopter. |
| **jest** + **jest-expo** + **@testing-library/react-native** | Bonus requirement ("testing unitario"). `jest-expo` is Expo's own preset for correctly transforming RN/Expo modules under Jest. `@testing-library/react-native` is on v14, which dropped the now-deprecated `react-test-renderer` in favor of its own maintained renderer — no `react-test-renderer` dependency needed anymore. |
| **eslint** + **eslint-config-expo** + **prettier** | Bonus requirement ("linting, formateo"). ESLint 9 with flat config (`eslint.config.js`) — the legacy `.eslintrc.js` format is deprecated and removed entirely in ESLint 10. `eslint-config-expo` is Expo's own official config, version-locked to each SDK release, so it stays correct automatically instead of hand-tracking `@typescript-eslint`/`eslint-plugin-react`/`eslint-plugin-react-hooks` versions ourselves. |

**Deliberately *not* used**, in favor of what Expo/RN/JS already provide:

- **No HTTP client** (`axios`, `ky`) — `fetch` + `AbortController`
  (`core/network/FetchHttpClient.ts`) cover GET + timeout entirely.
- **No state-management library** (Redux, Zustand, MobX, Jotai) — screen
  state is small and local; plain `useState`/`useCallback` in
  purpose-built hooks (`usePokemonList`, `usePokemonDetail`) is enough,
  and avoids a global store for data that's really just "this screen's
  async result."
- **No server-state library** (React Query, SWR) — the app only has two
  read endpoints and a hand-rolled cache-fallback strategy already
  satisfies the persistence requirement; adding a caching library on top
  of a caching layer we already wrote would be redundant.
- **No DI framework** (InversifyJS, tsyringe) — the dependency graph is
  small and fully static; `core/di/container.ts` wires it by hand in
  ~15 lines with full type-safety and no reflection metadata / decorator
  config.
- **No UI kit** (React Native Paper, NativeBase, Tamagui) — a small,
  self-contained token system (`presentation/theme/`) plus
  `StyleSheet.create` was enough for a focused two-screen app and keeps
  the visual design fully custom.
- **No list-virtualization library** (`FlashList`) — the built-in
  `FlatList`, tuned with `windowSize`/`maxToRenderPerBatch`/
  `removeClippedSubviews`, handles a paginated 20-per-page list without
  issue.

---

## Features

- **List screen**: first Pokémon of the National Pokédex, name + official
  artwork, 2-column grid.
- **Pagination**: incremental "load more" as the user scrolls
  (`onEndReached`), 20 at a time.
- **Pull to refresh**.
- **Detail screen**: types, abilities (including hidden abilities),
  base stats with proportional bars, height, weight, base experience.
- **Offline support**: last-seen list/detail pages remain browsable
  without a connection.
- **Visual states**: skeleton loaders on first load, inline error state
  with retry and kind-specific copy, empty state.
- **Accessibility**: labelled images, buttons and progress indicators;
  color contrast checked against the background tokens.
- **Performance**: memoized list item/badge/stat components, tuned
  `FlatList` virtualization props, image placeholders to avoid layout
  shift.

## Known trade-offs / possible next steps

- Cache entries never expire proactively (only used as a fallback) — a
  background refresh-on-focus policy driven by `CACHE_TTL_MS` would keep
  data fresher on long-lived sessions without changing the public API of
  `usePokemonList`.
- Search/filtering by name or type was out of scope for this challenge
  but would slot cleanly into a new `SearchPokemonUseCase` against the
  existing repository.
- E2E tests (Detox/Maestro) were not included; the unit test suite
  focuses on the domain and data layers, which is where the business
  logic and highest regression risk live.
