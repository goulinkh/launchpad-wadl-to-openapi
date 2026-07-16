import type { WadlNode } from "#wadl";
import {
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
import buildStandardOperation from "./buildStandardOperation.ts";
import findMethodWsOp from "./findMethodWsOp.ts";

/**
 * Build the OpenAPI `paths` object from the indexed WADL resource types.
 *
 * The service root maps to `/`. Top-level collections keep their concrete path
 * (e.g. `/branches`); other resource types use a templated path parameter
 * (e.g. `/{branch}`). Named operations are emitted as distinct sub-paths for
 * uniqueness (`/branches/getByUniqueName`); standard methods map onto the base
 * path. Special (`service-root`, `HostedFile`, `ScalarValue`) and collection
 * page resource types are skipped.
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
    const base = segment !== undefined ? `/${segment}` : `/{${rtId}}`;
    const pathParam: OpenApiSchema | undefined =
      segment !== undefined
        ? undefined
        : {
            name: rtId,
            in: "path",
            required: true,
            description: `URL path segment identifying the ${rtId} resource.`,
            schema: { type: "string" },
          };
    const resourceTypeDoc = collectDocText(resourceType);
    for (const method of toArray<WadlNode>(resourceType.method as WadlNode[])) {
      const httpMethod = (readAttr(method, "name") ?? "").toLowerCase();
      if (VALID_HTTP_METHODS[httpMethod] !== true) {
        continue;
      }
      const wsOp = findMethodWsOp(method);
      if (wsOp !== undefined) {
        const key = `${base}/${wsOp}`;
        (paths[key] ??= {})[httpMethod] = buildNamedOperation({
          method,
          resourceTypeId: rtId,
          wsOp,
          pathParam,
          schemas: context.schemas,
        });
        continue;
      }
      (paths[base] ??= {})[httpMethod] = buildStandardOperation({
        method,
        httpMethod,
        resourceTypeId: rtId,
        resourceTypeDoc,
        pathParam,
        schemas: context.schemas,
      });
    }
  }
  return paths;
}
