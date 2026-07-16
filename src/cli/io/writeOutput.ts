import { writeFile } from "node:fs/promises";
import { Result } from "better-result";
import { CliError } from "../errors.ts";

/**
 * Write text to a file, or to stdout when no path is given.
 *
 * @note Impure — writes to the filesystem or stdout.
 */
export default async function writeOutput(
  output: string | undefined,
  text: string,
): Promise<Result<void, CliError>> {
  if (output === undefined) {
    process.stdout.write(text);
    return Result.ok(undefined);
  }
  return Result.tryPromise({
    try: () => writeFile(output, text, "utf8"),
    catch: (cause) =>
      new CliError({ message: `Failed to write ${output}`, cause }),
  });
}
