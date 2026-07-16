import { Result } from "better-result";
import { convertWadl, type OpenApiDocument } from "#openapi";
import { buildApiUrl, fetchWadl, parseWadl } from "#wadl";
import readInput from "../io/readInput.ts";
import type { CliOptions } from "../schemas.ts";
import type { LoadError } from "../types.ts";

/**
 * Load and convert one version's WADL into an OpenAPI document.
 *
 * Reads from `--input` when set; otherwise derives the API URL from the
 * instance and `version` and fetches it. The parsed WADL is converted using
 * `version` as the document version. Propagates the first failure encountered.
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
    if (options.input !== undefined) {
      xml = yield* Result.await(readInput(options.input));
    } else {
      const url = yield* buildApiUrl({
        apiUrl: options.apiUrl,
        instance: options.instance,
        version,
      });
      xml = yield* Result.await(fetchWadl(url));
    }
    const application = yield* parseWadl(xml);
    return convertWadl(application, version);
  });
}
