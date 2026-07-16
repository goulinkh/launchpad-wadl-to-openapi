import { EXAMPLE_BY_PARAM } from "../constants.ts";
import type { OpenApiSchema } from "../types.ts";

/**
 * Build a placeholder example value for a query or body parameter.
 *
 * Prefers a curated example keyed by parameter name, then the first enum value,
 * then a type-appropriate default, falling back to the parameter name so the
 * "try it" form is never left blank.
 */
export default function buildParamExample(
  name: string,
  schema: OpenApiSchema,
): unknown {
  const curated = EXAMPLE_BY_PARAM[name];
  if (curated !== undefined) {
    return curated;
  }
  const enumValues = schema.enum;
  if (Array.isArray(enumValues) && enumValues.length > 0) {
    return enumValues[0];
  }
  if (schema.type === "integer") {
    return 1;
  }
  if (schema.type === "boolean") {
    return true;
  }
  if (schema.type === "array") {
    return [];
  }
  return name;
}
