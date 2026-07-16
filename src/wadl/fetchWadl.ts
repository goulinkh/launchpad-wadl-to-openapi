import { Result } from "better-result";
import { WADL_ACCEPT } from "./constants.ts";
import { WadlFetchError } from "./errors.ts";

/**
 * Fetch the raw WADL XML document from a Launchpad API root URL.
 *
 * Sends `Accept: application/vd.sun.wadl+xml` — the media type Launchpad uses
 * to serve its WADL description — and follows redirects. Returns a
 * `WadlFetchError` on network failure, a non-2xx response, or an unreadable
 * body.
 *
 * @note Impure — performs a network request.
 */
export default async function fetchWadl(
  url: string,
): Promise<Result<string, WadlFetchError>> {
  return Result.gen(async function* () {
    const response = yield* Result.await(
      Result.tryPromise({
        try: () => fetch(url, { headers: { Accept: WADL_ACCEPT }, redirect: "follow" }),
        catch: (cause) =>
          new WadlFetchError({
            url,
            message: `Network request to ${url} failed`,
            cause,
          }),
      }),
    );
    if (!response.ok) {
      return yield* new WadlFetchError({
        url,
        status: response.status,
        message: `Request to ${url} failed: HTTP ${response.status}`,
      });
    }
    const body = yield* Result.await(
      Result.tryPromise({
        try: () => response.text(),
        catch: (cause) =>
          new WadlFetchError({
            url,
            message: `Failed to read response body from ${url}`,
            cause,
          }),
      }),
    );
    return Result.ok(body);
  });
}
