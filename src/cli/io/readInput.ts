import { readFile } from "node:fs/promises";
import { Result } from "better-result";
import { CliError } from "../errors.ts";

/**
 * Read a local WADL file as UTF-8 text.
 *
 * @note Impure — reads from the filesystem.
 */
export default async function readInput(
  path: string,
): Promise<Result<string, CliError>> {
  return Result.tryPromise({
    try: () => readFile(path, "utf8"),
    catch: (cause) => new CliError({ message: `Failed to read ${path}`, cause }),
  });
}
