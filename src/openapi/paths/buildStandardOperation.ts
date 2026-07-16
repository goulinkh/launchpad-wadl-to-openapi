import type { WadlNode } from "#wadl";
import { JSON_MEDIA_TYPE } from "../constants.ts";
import buildSchemaRef from "../ref/buildSchemaRef.ts";
import type { OpenApiOperation, OpenApiSchema } from "../types.ts";
import findRepresentationId from "../xml/findRepresentationId.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import buildOkResponse from "./buildOkResponse.ts";
import findResponseRef from "./findResponseRef.ts";

/** Inputs for building a standard-method OpenAPI operation. */
interface StandardOperationArgs {
  method: WadlNode;
  httpMethod: string;
  resourceTypeId: string;
  resourceTypeDoc: string | undefined;
  pathParam: OpenApiSchema | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Build an OpenAPI operation for a standard WADL HTTP method (no `ws.op`).
 *
 * GET/PUT/PATCH map their JSON request and response bodies to component
 * schemas; DELETE reports a deletion with no body. `pathParam`, when given, is
 * attached for templated (non-top-level) resources. `resourceTypeDoc` supplies
 * the summary since standard methods carry no per-method documentation.
 */
export default function buildStandardOperation(
  args: StandardOperationArgs,
): OpenApiOperation {
  const {
    method,
    httpMethod,
    resourceTypeId,
    resourceTypeDoc,
    pathParam,
    schemas,
  } = args;
  const operation: OpenApiOperation = { tags: [resourceTypeId] };
  if (resourceTypeDoc !== undefined) {
    operation.summary = resourceTypeDoc.slice(0, 120);
  }
  const operationId = readAttr(method, "id");
  if (operationId !== undefined) {
    operation.operationId = operationId;
  }
  if (pathParam !== undefined) {
    operation.parameters = [pathParam];
  }

  const request = firstChild(method.request as WadlNode | WadlNode[]);
  const representation =
    request !== undefined
      ? firstChild((request as WadlNode).representation as WadlNode | WadlNode[])
      : undefined;
  const requestRef =
    representation !== undefined
      ? buildSchemaRef(
          schemas,
          findRepresentationId(readAttr(representation, "href")),
        )
      : undefined;
  if (requestRef !== undefined) {
    operation.requestBody = {
      required: true,
      content: { [JSON_MEDIA_TYPE]: { schema: requestRef } },
    };
  }

  if (httpMethod === "delete") {
    operation.responses = { "200": { description: "Resource deleted." } };
  } else {
    operation.responses = {
      "200": buildOkResponse(findResponseRef(method, schemas)),
    };
  }
  return operation;
}
