/**
 * Minimal `Result<T, E>` (a.k.a. `Either`) implementation.
 *
 * Why hand-roll this instead of pulling in `fp-ts` or `neverthrow`?
 * The Pokedex challenge is intentionally small in scope: we need exactly
 * one behavior (success | typed failure, propagated across async
 * boundaries without `try/catch` sprinkled through every hook and
 * component) and about twenty lines gives us that with zero dependency
 * surface, zero bundle cost, and nothing new for a reviewer to learn.
 * If the app grew to need `map`/`chain`/`Task` composition, that would
 * be the point to justify pulling in a real functional library.
 */
export type Result<T, E> = Success<T> | Failure<E>;

export interface Success<T> {
  readonly ok: true;
  readonly value: T;
}

export interface Failure<E> {
  readonly ok: false;
  readonly error: E;
}

export function success<T>(value: T): Success<T> {
  return { ok: true, value };
}

export function failure<E>(error: E): Failure<E> {
  return { ok: false, error };
}
