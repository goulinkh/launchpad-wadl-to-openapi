import type { OpenApiSchema } from "../types.ts";

/**
 * Build a `$ref` to a component schema, or undefined when it does not exist.
 *
 * Centralises the `#/components/schemas/<id>` reference format and guards
 * against dangling references by only linking ids present in `schemas`.
 */
export default function buildSchemaRef(
  schemas: Record<string, OpenApiSchema>,
  id: string | undefined,
): OpenApiSchema | undefined {
  if (id === undefined || !(id in schemas)) {
    return undefined;
  }
  return { $ref: `#/components/schemas/${id}` };
}
