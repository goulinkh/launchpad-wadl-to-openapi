import { Result } from "better-result";
import { WadlFetchError } from "./errors.ts";

/**
 * Fetch the service-root JSON and return its string-valued links.
 *
 * The WADL only names the service-root links (e.g. `distributions_collection_link`)
 * and their target resource type; it does not carry the real URL, which is
 * often irregular (`distributions` is served at `/distros`, `countries` at
 * `/+countries`). Those concrete URLs live only in the runtime service-root
 * JSON document, so this fetches it (with `Accept: application/json`) and
 * returns a map of link name to URL string. Non-string entries are dropped.
 *
 * @note Impure — performs a network request.
 */
export default async function fetchServiceRoot(
  baseUrl: string,
): Promise<Result<Record<string, string>, WadlFetchError>> {
  return Result.gen(async function* () {
    const response = yield* Result.await(
      Result.tryPromise({
        try: () =>
          fetch(baseUrl, { headers: { Accept: "application/json" }, redirect: "follow" }),
        catch: (cause) =>
          new WadlFetchError({
            url: baseUrl,
            message: `Network request to ${baseUrl} failed`,
            cause,
          }),
      }),
    );
    if (!response.ok) {
      return yield* new WadlFetchError({
        url: baseUrl,
        status: response.status,
        message: `Request to ${baseUrl} failed: HTTP ${response.status}`,
      });
    }
    const parsed = yield* Result.await(
      Result.tryPromise({
        try: () => response.json() as Promise<Record<string, unknown>>,
        catch: (cause) =>
          new WadlFetchError({
            url: baseUrl,
            message: `Failed to parse service-root JSON from ${baseUrl}`,
            cause,
          }),
      }),
    );
    const links: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") {
        links[key] = value;
      }
    }
    return Result.ok(links);
  });
}
