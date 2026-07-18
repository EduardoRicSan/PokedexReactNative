import { AppError } from '../../domain/errors/AppError';

/**
 * Discriminated union modeling every state a screen driven by async data
 * can be in. Screens `switch`/branch on `status` instead of juggling
 * separate `loading`/`error`/`data` booleans that could (incorrectly)
 * be true at the same time -- this makes invalid states unrepresentable,
 * which directly satisfies "include visual states for loading, error and
 * empty data".
 */
export type AsyncState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'refreshing'; readonly data: T }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'empty' }
  | { readonly status: 'error'; readonly error: AppError };
