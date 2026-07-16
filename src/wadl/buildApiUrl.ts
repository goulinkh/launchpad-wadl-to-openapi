import { Result } from "better-result";
import { API_HOST_PREFIX } from "./constants.ts";
import { WadlUrlError } from "./errors.ts";

/** Options describing which Launchpad WADL document to locate. */
interface ApiUrlOptions {
  /** Full API root URL; when set it overrides `instance` and `version`. */
  apiUrl?: string;
  /** Launchpad instance host, e.g. `launchpad.net`. */
  instance: string;
  /** API version segment, e.g. `devel`, `beta`, or `1.0`. */
  version: string;
}

/**
 * Build the API root URL for a Launchpad WADL document.
 *
 * When `apiUrl` is provided it is used verbatim, with a trailing slash ensured.
 * Otherwise the URL is derived as `https://api.<instance>/<version>/`; when
 * `instance` is itself a URL, only its host is used, and an `api.` prefix is
 * added unless already present. Returns a `WadlUrlError` when `instance` is a
 * malformed URL.
 */
export default function buildApiUrl(
  options: ApiUrlOptions,
): Result<string, WadlUrlError> {
  const { apiUrl, instance, version } = options;
  if (apiUrl !== undefined) {
    return Result.ok(apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`);
  }
  const host: Result<string, WadlUrlError> = instance.includes("://")
    ? Result.try({
        try: () => new URL(instance).host,
        catch: () =>
          new WadlUrlError({
            instance,
            message: `Invalid instance URL: ${instance}`,
          }),
      })
    : Result.ok(instance);
  return host.map((resolved) => {
    const apiHost = resolved.startsWith(API_HOST_PREFIX)
      ? resolved
      : `${API_HOST_PREFIX}${resolved}`;
    return `https://${apiHost}/${version}/`;
  });
}
