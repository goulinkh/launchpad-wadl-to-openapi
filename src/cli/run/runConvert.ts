import { Result } from "better-result";
import { renderSpec } from "#render";
import writeOutput from "../io/writeOutput.ts";
import type { CliOptions } from "../schemas.ts";
import type { LoadError } from "../types.ts";
import loadSpec from "./loadSpec.ts";

/**
 * Run the `convert` command: load one spec and write it as YAML or JSON.
 *
 * Writes to the `--output` file, or to stdout when no output is given.
 *
 * @note Impure — performs network/file I/O and writes output.
 */
export default async function runConvert(
  options: CliOptions,
): Promise<Result<void, LoadError>> {
  return Result.gen(async function* () {
    const document = yield* Result.await(loadSpec(options, options.version));
    const text = renderSpec(document, options.format);
    yield* Result.await(writeOutput(options.output, text));
    return Result.ok(undefined);
  });
}
