import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Result } from "better-result";
import { INDEX_FILENAME, SITE_TITLE } from "./constants.ts";
import { SiteWriteError } from "./errors.ts";
import renderIndexHtml from "./renderIndexHtml.ts";
import type { SiteSpec } from "./types.ts";

/**
 * Write a static Scalar API reference site to `outputDir`.
 *
 * Creates the directory, writes each rendered spec under its filename, then
 * writes an `index.html` that mounts Scalar with every spec as a selectable
 * source. Returns a `SiteWriteError` if the directory or any file cannot be
 * written.
 *
 * @note Impure — creates a directory and writes files.
 */
export default async function buildSite(
  outputDir: string,
  specs: SiteSpec[],
): Promise<Result<void, SiteWriteError>> {
  return Result.gen(async function* () {
    yield* Result.await(
      Result.tryPromise({
        try: () => mkdir(outputDir, { recursive: true }),
        catch: (cause) =>
          new SiteWriteError({
            path: outputDir,
            message: `Failed to create directory ${outputDir}`,
            cause,
          }),
      }),
    );
    for (const spec of specs) {
      const specPath = join(outputDir, spec.filename);
      yield* Result.await(
        Result.tryPromise({
          try: () => writeFile(specPath, spec.content, "utf8"),
          catch: (cause) =>
            new SiteWriteError({
              path: specPath,
              message: `Failed to write ${specPath}`,
              cause,
            }),
        }),
      );
    }
    const sources = specs.map((spec) => ({
      title: spec.version,
      url: spec.filename,
    }));
    const indexPath = join(outputDir, INDEX_FILENAME);
    yield* Result.await(
      Result.tryPromise({
        try: () =>
          writeFile(indexPath, renderIndexHtml(sources, SITE_TITLE), "utf8"),
        catch: (cause) =>
          new SiteWriteError({
            path: indexPath,
            message: `Failed to write ${indexPath}`,
            cause,
          }),
      }),
    );
    return Result.ok(undefined);
  });
}
