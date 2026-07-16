import type { WadlNode } from "#wadl";
import { JSON_MEDIA_TYPE } from "../constants.ts";
import type { OpenApiSchema } from "../types.ts";
import readAttr from "../xml/readAttr.ts";
import buildRepresentationSchema from "./buildRepresentationSchema.ts";

/**
 * Build the OpenAPI `components/schemas` map from WADL representations.
 *
 * Every top-level JSON `<representation>` with an id (`*-full`, `*-diff`,
 * `*-page`, `service-root-json`, ...) becomes one reusable schema.
 */
export default function buildSchemas(
  representations: Record<string, WadlNode>,
): Record<string, OpenApiSchema> {
  const schemaIds: Record<string, true> = {};
  for (const [id, representation] of Object.entries(representations)) {
    if (readAttr(representation, "mediaType") === JSON_MEDIA_TYPE) {
      schemaIds[id] = true;
    }
  }
  const schemas: Record<string, OpenApiSchema> = {};
  for (const [id, representation] of Object.entries(representations)) {
    if (readAttr(representation, "mediaType") === JSON_MEDIA_TYPE) {
      schemas[id] = buildRepresentationSchema(representation, schemaIds);
    }
  }
  return schemas;
}
