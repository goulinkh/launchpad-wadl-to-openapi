import {
  EXAMPLE_BY_RESOURCE,
  PAGE_RESOURCE_SUFFIX,
  SERVICE_ROOT_REPRESENTATION,
  SERVICE_ROOT_TYPE,
  SPECIAL_RESOURCE_TYPES,
} from "../constants.ts";
import buildSchemaRef from "../ref/buildSchemaRef.ts";
import type {
  ConversionContext,
  OpenApiPathItem,
  OpenApiSchema,
} from "../types.ts";
import buildOkResponse from "./buildOkResponse.ts";
import buildResourceItem from "./buildResourceItem.ts";

/**
 * Build the OpenAPI `paths` object from the indexed WADL resource types.
 *
 * The service root maps to `/`. Top-level collections and singletons use their
 * real runtime URL from the service-root links (e.g. `/distros`, `/+git`,
 * `/people/+me`), so requests are directly callable; other resource types use a
 * templated path parameter (e.g. `/{distribution}`) carrying a real example
 * value. Each resource's methods are merged onto its single URL. Special
 * (`service-root`, `HostedFile`, `ScalarValue`) and collection page resource
 * types are skipped.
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
    const base = isToplevel ? `/${segment}` : `/{${rtId}}`;
    const pathParam: OpenApiSchema | undefined = isToplevel
      ? undefined
      : {
          name: rtId,
          in: "path",
          required: true,
          description: `URL path of the ${rtId} resource (assigned at runtime; the example is a real instance).`,
          schema: { type: "string" },
          example: EXAMPLE_BY_RESOURCE[rtId] ?? rtId,
        };
    const item = buildResourceItem({
      resourceTypeId: rtId,
      resourceType,
      pathParam,
      schemas: context.schemas,
    });
    if (Object.keys(item).length > 0) {
      paths[base] = item;
    }
  }
  return paths;
}
