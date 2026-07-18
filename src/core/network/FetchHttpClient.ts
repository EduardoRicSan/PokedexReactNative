import { AppError } from '../../domain/errors/AppError';
import { IHttpClient } from './IHttpClient';

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * `IHttpClient` implementation built entirely on the `fetch` global that
 * React Native ships with -- no `axios`, no `ky`. For a client this only
 * needs "GET JSON, with a timeout, from a couple of endpoints", adding an
 * HTTP library would mean pulling in interceptors, adapters and a larger
 * bundle to replace three lines of `fetch` + `AbortController`. KISS wins
 * here; a heavier client would only be justified by real complexity
 * (auth refresh flows, request cancellation across many concurrent
 * in-flight calls, multipart uploads, etc.) that this app doesn't have.
 */
export class FetchHttpClient implements IHttpClient {
  constructor(private readonly timeoutMs: number = DEFAULT_TIMEOUT_MS) {}

  async get<T>(url: string, signal?: AbortSignal): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    // Let an externally-provided signal (e.g. "screen unmounted") also
    // cancel the request, without losing our own timeout guard.
    const onExternalAbort = () => controller.abort();
    signal?.addEventListener('abort', onExternalAbort);

    try {
      const response = await fetch(url, { signal: controller.signal });

      if (!response.ok) {
        throw buildHttpError(response.status);
      }

      return (await response.json()) as T;
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onExternalAbort);
    }
  }
}

function buildHttpError(status: number): AppError {
  if (status === 404) {
    return { kind: 'notFound', message: 'That Pokémon could not be found.' };
  }
  return { kind: 'network', message: `Request failed with status ${status}.` };
}
