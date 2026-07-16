/**
 * OpenAPI domain: convert a parsed WADL tree into an OpenAPI 3.0 document.
 * @module openapi
 */
export { default as convertWadl } from "./document/convertWadl.ts";
export { ConversionError } from "./errors.ts";
export type {
  OpenApiDocument,
  OpenApiSchema,
  OpenApiOperation,
  OpenApiPathItem,
} from "./types.ts";
