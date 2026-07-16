/**
 * Shared types for the render domain.
 *
 * `OutputFormat` is the single vocabulary of serialization formats the CLI and
 * site builder select between; keeping it here lets both depend on one source.
 */

/** Serialization format for a rendered OpenAPI document. */
export type OutputFormat = "yaml" | "json";
