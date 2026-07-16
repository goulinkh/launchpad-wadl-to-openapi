import { Result } from "better-result";
import { renderSpec } from "#render";
import { buildSite, SiteWriteError, type SiteSpec } from "#site";
import { DEFAULT_SITE_DIR } from "../constants.ts";
import type { CliOptions } from "../schemas.ts";
import type { LoadError } from "../types.ts";
import loadSpec from "./loadSpec.ts";

/**
 * Run the `site` command: load every requested version and write a Scalar site.
 *
 * Each version becomes a `launchpad-<version>.openapi.<format>` file plus an
 * `index.html` that mounts Scalar with all of them as selectable sources.
 *
 * @note Impure — performs network/file I/O and writes the site directory.
 */
export default async function runSite(
  options: CliOptions,
): Promise<Result<void, LoadError | SiteWriteError>> {
  const outputDir = options.output ?? DEFAULT_SITE_DIR;
  return Result.gen(async function* () {
    const specs: SiteSpec[] = [];
    for (const version of options.versions) {
      const document = yield* Result.await(loadSpec(options, version));
      specs.push({
        version,
        filename: `launchpad-${version}.openapi.${options.format}`,
        content: renderSpec(document, options.format),
      });
    }
    yield* Result.await(buildSite(outputDir, specs));
    return Result.ok(undefined);
  });
}
