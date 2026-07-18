/**
 * Discriminated-union error model shared by every layer.
 *
 * Rather than throwing arbitrary `Error` instances (which lose type
 * information the moment they cross an `async` boundary and force every
 * caller to `instanceof`-guess what went wrong), each failure case is an
 * explicit, serializable object with a `kind` tag. That lets the UI layer
 * do exhaustive `switch (error.kind)` handling and pick the right copy
 * ("check your connection" vs "that Pokémon doesn't exist") with full
 * compiler support.
 */
export type AppError =
  | { readonly kind: 'network'; readonly message: string }
  | { readonly kind: 'notFound'; readonly message: string }
  | { readonly kind: 'timeout'; readonly message: string }
  | { readonly kind: 'parsing'; readonly message: string }
  | { readonly kind: 'storage'; readonly message: string }
  | { readonly kind: 'unknown'; readonly message: string };

export function toAppError(error: unknown): AppError {
  if (isAppError(error)) {
    return error;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return { kind: 'timeout', message: 'The request took too long to respond.' };
    }
    return { kind: 'unknown', message: error.message };
  }

  return { kind: 'unknown', message: 'An unexpected error occurred.' };
}

function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'kind' in error &&
    'message' in error
  );
}
