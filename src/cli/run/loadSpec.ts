import { Result } from "better-result";
import { convertWadl, type OpenApiDocument } from "#openapi";
import { buildApiUrl, fetchServiceRoot, fetchWadl, parseWadl } from "#wadl";
import readInput from "../io/readInput.ts";
import type { CliOptions } from "../schemas.ts";
import type { LoadError } from "../types.ts";

/**
 * Load and convert one version's WADL into an OpenAPI document.
 *
 * Reads from `--input` when set; otherwise derives the API URL from the
 * instance and `version`, fetches the WADL, and also fetches the service-root
 * JSON so top-level collections resolve to their real URLs. A failed
 * service-root fetch degrades gracefully to name-derived paths rather than
 * failing the conversion. Converts with `version` as the document version and
 * propagates the first fatal failure.
 *
 * @note Impure — performs network or filesystem I/O unless `--input` is a
 * local file.
 */
export default async function loadSpec(
  options: CliOptions,
  version: string,
): Promise<Result<OpenApiDocument, LoadError>> {
  return Result.gen(async function* () {
    let xml: string;
    let links: Record<string, string> | undefined;
    if (options.input !== undefined) {
      xml = yield* Result.await(readInput(options.input));
    } else {
      const url = yield* buildApiUrl({
        apiUrl: options.apiUrl,
        instance: options.instance,
        version,
      });
      xml = yield* Result.await(fetchWadl(url));
      const serviceRoot = await fetchServiceRoot(url);
      links = Result.isOk(serviceRoot) ? serviceRoot.value : undefined;
    }
    const application = yield* parseWadl(xml);
    return convertWadl(application, version, links);
  });
}
