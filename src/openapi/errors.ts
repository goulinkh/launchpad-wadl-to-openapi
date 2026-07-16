import { TaggedError } from "better-result";

/** Raised when a parsed WADL tree cannot be converted to an OpenAPI document. */
export class ConversionError extends TaggedError("ConversionError")<{
  message: string;
}>() {}
