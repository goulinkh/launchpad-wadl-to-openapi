import { TaggedError } from "better-result";

/** Raised when a static site file cannot be created or written. */
export class SiteWriteError extends TaggedError("SiteWriteError")<{
  path: string;
  message: string;
  cause?: unknown;
}>() {}
