import { stringify as stringifyYaml } from "yaml";
import type { OpenApiDocument } from "#openapi";
import type { OutputFormat } from "./types.ts";

/**
 * Serialize an OpenAPI document to a string in the requested format.
 *
 * JSON is pretty-printed with two-space indentation and a trailing newline.
 * YAML uses unlimited line width so long descriptions are not wrapped, which
 * keeps generated specs stable and diff-friendly.
 */
export default function renderSpec(
  document: OpenApiDocument,
  format: OutputFormat,
): string {
  if (format === "json") {
    return `${JSON.stringify(document, null, 2)}\n`;
  }
  return stringifyYaml(document, { lineWidth: 0 });
}
