import { TaggedError } from "better-result";

/** Raised for CLI usage errors and local file I/O failures. */
export class CliError extends TaggedError("CliError")<{
  message: string;
  cause?: unknown;
}>() {}
