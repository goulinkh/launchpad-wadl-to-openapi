/**
 * Shared types for the CLI domain.
 *
 * `ParsedArgs` is the untyped output of argv parsing, before schema validation.
 * `LoadError` unifies every failure that fetching, reading, parsing, and
 * converting a spec can produce, so command runners can declare one error type.
 */
import type { ConversionError } from "#openapi";
import type { WadlFetchError, WadlParseError, WadlUrlError } from "#wadl";
import type { CliError } from "./errors.ts";

/** Raw argv parse result: collected flag values and the help flag. */
export interface ParsedArgs {
  help: boolean;
  raw: Record<string, string>;
}

/** Union of every failure that loading and converting a spec can produce. */
export type LoadError =
  | WadlUrlError
  | WadlFetchError
  | WadlParseError
  | ConversionError
  | CliError;
