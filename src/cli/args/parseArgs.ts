import { Result } from "better-result";
import { COMMANDS, FLAG_ALIASES, FLAG_TO_KEY } from "../constants.ts";
import { CliError } from "../errors.ts";
import type { ParsedArgs } from "../types.ts";

/**
 * Parse process argv into raw flag values.
 *
 * The first `convert`/`site` token selects the command; `--help`/`-h` sets the
 * help flag; every other `--flag value` (or `-o value`) is collected as a raw
 * string keyed by its option name. Returns a `CliError` for an unknown flag or
 * a flag missing its value. Defaults and validation are applied later by the
 * options schema.
 */
export default function parseArgs(argv: string[]): Result<ParsedArgs, CliError> {
  const raw: Record<string, string> = {};
  let help = false;
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === undefined) {
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      help = true;
      continue;
    }
    if (COMMANDS[arg] === true) {
      raw.command = arg;
      continue;
    }
    const flagName =
      FLAG_ALIASES[arg] ?? (arg.startsWith("--") ? arg.slice(2) : undefined);
    const key = flagName !== undefined ? FLAG_TO_KEY[flagName] : undefined;
    if (key === undefined) {
      return Result.err(new CliError({ message: `Unknown argument: ${arg}` }));
    }
    const value = argv[++index];
    if (value === undefined) {
      return Result.err(new CliError({ message: `Missing value for ${arg}` }));
    }
    raw[key] = value;
  }
  return Result.ok({ help, raw });
}
