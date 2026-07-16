import { Result } from "better-result";
import { SiteWriteError } from "#site";
import parseArgs from "../args/parseArgs.ts";
import { USAGE } from "../constants.ts";
import { CliError } from "../errors.ts";
import { optionsSchema } from "../schemas.ts";
import type { LoadError } from "../types.ts";
import runConvert from "./runConvert.ts";
import runSite from "./runSite.ts";

/**
 * Parse argv, validate options, and dispatch to the selected command.
 *
 * Prints usage to stdout for `--help`. Returns a `CliError` for a bad argument
 * or an invalid option, otherwise the result of the `convert` or `site`
 * command.
 *
 * @note Impure — writes usage to stdout and runs I/O commands.
 */
export default async function runCli(
  argv: string[],
): Promise<Result<void, LoadError | SiteWriteError>> {
  const parsed = parseArgs(argv);
  if (Result.isError(parsed)) {
    return Result.err(parsed.error);
  }
  if (parsed.value.help) {
    process.stdout.write(USAGE);
    return Result.ok(undefined);
  }
  const validated = optionsSchema.safeParse(parsed.value.raw);
  if (!validated.success) {
    const message = validated.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    return Result.err(new CliError({ message: `Invalid options: ${message}` }));
  }
  const options = validated.data;
  return options.command === "site"
    ? runSite(options)
    : runConvert(options);
}
