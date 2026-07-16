import { JSON_MEDIA_TYPE } from "../constants.ts";
import type { OpenApiSchema } from "../types.ts";

/**
 * Build an OpenAPI 200 response object.
 *
 * Attaches a JSON body schema when `ref` is present; otherwise describes a
 * body-less success. Centralises the response shape shared by every operation.
 */
export default function buildOkResponse(
  ref: OpenApiSchema | undefined,
  description = "Successful response",
): OpenApiSchema {
  const response: OpenApiSchema = { description };
  if (ref !== undefined) {
    response.content = { [JSON_MEDIA_TYPE]: { schema: ref } };
  }
  return response;
}
