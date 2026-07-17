import type { WadlNode } from "#wadl";
import {
  EXAMPLE_BY_RESOURCE,
  PAGE_RESOURCE_SUFFIX,
  SERVICE_ROOT_REPRESENTATION,
  SERVICE_ROOT_TYPE,
  SPECIAL_RESOURCE_TYPES,
  VALID_HTTP_METHODS,
} from "../constants.ts";
import buildSchemaRef from "../ref/buildSchemaRef.ts";
import type {
  ConversionContext,
  OpenApiPathItem,
  OpenApiSchema,
} from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";
import buildNamedOperation from "./buildNamedOperation.ts";
import buildOkResponse from "./buildOkResponse.ts";
import buildResourcePath from "./buildResourcePath.ts";
import buildStandardOperation from "./buildStandardOperation.ts";
import findMethodWsOp from "./findMethodWsOp.ts";

/** Standard HTTP methods handled on the base resource path. */
const STANDARD_METHODS: Record<string, true> = {
  get: true,
  put: true,
  patch: true,
  delete: true,
};

/**
 * Build the OpenAPI `paths` object from the indexed WADL resource types.
 *
 * The service root maps to `/`. Top-level collections and singletons use their
 * real runtime URL from the service-root links (e.g. `/distros`, `/+git`,
 * `/people/+me`); other resource types use a templated path. Known resource
 * types are seeded with a real example instance (e.g.
 * `/{git_repository}/.../+git/{...}`); all others use the resource type id as
 * a generic editable default so none of their WADL operations are omitted.
 * Standard read/write methods live on the base path, and each named
 * operation is its own endpoint keyed by its `ws.op` value (e.g.
 * `/people?ws.op=find`) so it carries its own parameters and response schema.
 * Special (`service-root`, `HostedFile`, `ScalarValue`) and collection page
 * resource types are skipped.
 */
export default function buildPaths(
  context: ConversionContext,
): Record<string, OpenApiPathItem> {
  const paths: Record<string, OpenApiPathItem> = {};
  if (SERVICE_ROOT_TYPE in context.resourceTypes) {
    paths["/"] = {
      get: {
        tags: [SERVICE_ROOT_TYPE],
        summary: "The root of the web service.",
        operationId: "service-root-get",
        responses: {
          "200": buildOkResponse(
            buildSchemaRef(context.schemas, SERVICE_ROOT_REPRESENTATION),
          ),
        },
      },
    };
  }
  for (const [rtId, resourceType] of Object.entries(context.resourceTypes)) {
    if (
      SPECIAL_RESOURCE_TYPES[rtId] === true ||
      rtId.endsWith(PAGE_RESOURCE_SUFFIX)
    ) {
      continue;
    }
    const segment = context.toplevel[rtId];
    const isToplevel = segment !== undefined && segment !== "";
    let base: string;
    let pathParams: OpenApiSchema[];
    if (isToplevel) {
      base = `/${segment}`;
      pathParams = [];
    } else {
      // Launchpad assigns entry URLs dynamically. A curated real example keeps
      // common endpoints runnable via a seeded default; without one, the
      // resource still gets an editable placeholder path so its WADL operations
      // are documented rather than silently discarded.
      ({ base, pathParams } = buildResourcePath(
        rtId,
        EXAMPLE_BY_RESOURCE[rtId],
      ));
    }
    const resourceTypeDoc = collectDocText(resourceType);
    const baseItem: OpenApiPathItem = {};
    for (const method of toArray<WadlNode>(resourceType.method as WadlNode[])) {
      const httpMethod = (readAttr(method, "name") ?? "").toLowerCase();
      if (VALID_HTTP_METHODS[httpMethod] !== true) {
        continue;
      }
      const wsOp = findMethodWsOp(method);
      if (wsOp === undefined) {
        if (STANDARD_METHODS[httpMethod] === true) {
          baseItem[httpMethod] = buildStandardOperation({
            method,
            httpMethod,
            resourceTypeId: rtId,
            resourceTypeDoc,
            pathParams,
            schemas: context.schemas,
          });
        }
        continue;
      }
      const key = `${base}?ws.op=${wsOp}`;
      (paths[key] ??= {})[httpMethod] = buildNamedOperation({
        method,
        wsOp,
        resourceTypeId: rtId,
        pathParams,
        schemas: context.schemas,
      });
    }
    if (Object.keys(baseItem).length > 0) {
      paths[base] = baseItem;
    }
  }
  return paths;
}
