/**
 * Shared types for the OpenAPI conversion domain.
 *
 * The OpenAPI document is modelled loosely: `Record`-based aliases keep the
 * builders flexible while `OpenApiDocument` fixes the top-level shape that the
 * render and site domains depend on. `ConversionContext` threads the indexed
 * WADL tree and the built schemas through the path/document builders so no
 * builder needs to re-index the source.
 */
import type { WadlNode } from "#wadl";

/** An OpenAPI Schema Object (or a `$ref` to one). */
export type OpenApiSchema = Record<string, unknown>;

/** An OpenAPI Operation Object. */
export type OpenApiOperation = Record<string, unknown>;

/** An OpenAPI Path Item Object, keyed by lowercase HTTP method. */
export type OpenApiPathItem = Record<string, OpenApiOperation>;

/** A complete OpenAPI 3.0 document. */
export interface OpenApiDocument {
  openapi: string;
  info: Record<string, unknown>;
  servers: Array<{ url: string }>;
  tags: Array<{ name: string }>;
  paths: Record<string, OpenApiPathItem>;
  components: { schemas: Record<string, OpenApiSchema> };
}

/** Indexed WADL tree plus built schemas, shared across the builders. */
export interface ConversionContext {
  /** JSON representations keyed by id. */
  representations: Record<string, WadlNode>;
  /** Resource types keyed by id. */
  resourceTypes: Record<string, WadlNode>;
  /** Resource-type id to concrete top-level path segment. */
  toplevel: Record<string, string>;
  /** Built `components/schemas`, keyed by representation id. */
  schemas: Record<string, OpenApiSchema>;
}

/** One parameter of a named operation, extracted from its WADL request. */
export interface OpParam {
  name: string;
  schema: OpenApiSchema;
  required: boolean;
}

/** The parameters of a named operation and how they are transmitted. */
export interface OpParams {
  params: OpParam[];
  /** True when the request body is `application/x-www-form-urlencoded`. */
  formEncoded: boolean;
}
