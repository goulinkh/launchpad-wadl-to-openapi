import { TaggedError } from "better-result";

/** Raised when the API root URL cannot be derived from the given instance. */
export class WadlUrlError extends TaggedError("WadlUrlError")<{
  instance: string;
  message: string;
}>() {}

/**
 * Raised when fetching the WADL document over HTTP fails.
 *
 * `status` is present when a response was received but was not successful;
 * `cause` carries the underlying network error when the request never
 * completed.
 */
export class WadlFetchError extends TaggedError("WadlFetchError")<{
  url: string;
  message: string;
  status?: number;
  cause?: unknown;
}>() {}

/** Raised when the fetched document cannot be parsed as WADL XML. */
export class WadlParseError extends TaggedError("WadlParseError")<{
  message: string;
  cause?: unknown;
}>() {}
