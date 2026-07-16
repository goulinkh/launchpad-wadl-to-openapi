import { z } from "zod";
import {
  DEFAULT_INSTANCE,
  DEFAULT_VERSION,
  DEFAULT_VERSIONS,
} from "./constants.ts";

/**
 * Validated, normalized CLI options.
 *
 * `versions` is accepted as a comma-separated string and transformed into a
 * trimmed, non-empty array so downstream code always receives the list shape.
 */
export const optionsSchema = z.object({
  command: z.enum(["convert", "site"]).default("convert"),
  instance: z.string().min(1).default(DEFAULT_INSTANCE),
  version: z.string().min(1).default(DEFAULT_VERSION),
  versions: z
    .string()
    .default(DEFAULT_VERSIONS)
    .transform((value) =>
      value
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0),
    ),
  apiUrl: z.string().url().optional(),
  input: z.string().min(1).optional(),
  output: z.string().min(1).optional(),
  format: z.enum(["yaml", "json"]).default("yaml"),
});

/** Validated CLI options with normalized output shapes. */
export type CliOptions = z.output<typeof optionsSchema>;
