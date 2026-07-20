import type { OpenApiSchema } from "../types.ts";

const STRING_RETURN_PATTERN = /\ba string\b/i;
const URI_RETURN_PATTERN = /\b(url|link)\b/i;
const BOOLEAN_RETURN_PATTERN = /^\s*True if\b/i;
const COLLECTION_OF_URLS_PATTERN = /\bcollection of urls\b/i;
const BUILD_SUMMARIES_PATTERN = /\bstatus summaries for the given ids\b/i;

/** Infer a response schema from a small, conservative return-doc whitelist. */
export default function inferResponseSchema(
  returnDoc: string | undefined,
): OpenApiSchema | undefined {
  if (returnDoc === undefined || returnDoc.trim().length === 0) {
    return undefined;
  }
  if (STRING_RETURN_PATTERN.test(returnDoc)) {
    const schema: OpenApiSchema = { type: "string", nullable: true };
    if (URI_RETURN_PATTERN.test(returnDoc)) {
      schema.format = "uri";
    }
    return schema;
  }
  if (BOOLEAN_RETURN_PATTERN.test(returnDoc)) {
    return { type: "boolean", nullable: true };
  }
  if (COLLECTION_OF_URLS_PATTERN.test(returnDoc)) {
    return {
      type: "array",
      items: { type: "string", format: "uri" },
    };
  }
  if (BUILD_SUMMARIES_PATTERN.test(returnDoc)) {
    return {
      type: "object",
      additionalProperties: { type: "object" },
    };
  }
  return undefined;
}
