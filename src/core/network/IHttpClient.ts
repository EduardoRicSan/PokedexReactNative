/**
 * Abstraction over "get me JSON from a URL". PokéAPI's data source depends
 * on this interface, not on the global `fetch`, so:
 *  1. Timeout/retry/error-normalization logic lives in exactly one place.
 *  2. Unit tests can inject a fake client instead of mocking global fetch.
 *  3. We are not "coupling the visual/business layers to the network
 *     implementation" (an explicit requirement of the brief).
 */
export interface IHttpClient {
  get<T>(url: string, signal?: AbortSignal): Promise<T>;
}
