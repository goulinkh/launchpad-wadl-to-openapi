import type { WadlNode } from "#wadl";
import { FORM_MEDIA_TYPE, WS_OP } from "../constants.ts";
import buildParamSchema from "../param/buildParamSchema.ts";
import type { OpenApiOperation, OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";
import buildOkResponse from "./buildOkResponse.ts";
import findResponseRef from "./findResponseRef.ts";

/** Inputs for building a named-operation OpenAPI operation. */
interface NamedOperationArgs {
  method: WadlNode;
  resourceTypeId: string;
  wsOp: string;
  pathParam: OpenApiSchema | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Build an OpenAPI operation for a WADL named operation (`ws.op`).
 *
 * `ws.op` is emitted as a required, fixed-value query parameter. Remaining
 * request params become query parameters, unless the request is form-encoded
 * (POST operations), in which case they become an
 * `application/x-www-form-urlencoded` request body. `pathParam`, when given, is
 * prepended for templated (non-top-level) resources.
 */
export default function buildNamedOperation(
  args: NamedOperationArgs,
): OpenApiOperation {
  const { method, resourceTypeId, wsOp, pathParam, schemas } = args;
  const request = firstChild(method.request as WadlNode | WadlNode[]);
  const representation =
    request !== undefined
      ? firstChild((request as WadlNode).representation as WadlNode | WadlNode[])
      : undefined;
  const formEncoded =
    representation !== undefined &&
    readAttr(representation, "mediaType") === FORM_MEDIA_TYPE;
  const source = (representation ?? request) as WadlNode | undefined;

  const queryParams: OpenApiSchema[] = [];
  const bodyProperties: Record<string, OpenApiSchema> = {};
  const bodyRequired: string[] = [];
  const sourceParams =
    source !== undefined ? toArray<WadlNode>(source.param as WadlNode[]) : [];
  for (const param of sourceParams) {
    const name = readAttr(param, "name");
    if (name === undefined || name === WS_OP) {
      continue;
    }
    const schema = buildParamSchema(param);
    const required = readAttr(param, "required") === "true";
    if (formEncoded) {
      bodyProperties[name] = schema;
      if (required) {
        bodyRequired.push(name);
      }
      continue;
    }
    const description = schema.description;
    delete schema.description;
    const queryParam: OpenApiSchema = { name, in: "query" };
    if (required) {
      queryParam.required = true;
    }
    if (description !== undefined) {
      queryParam.description = description;
    }
    queryParam.schema = schema;
    queryParams.push(queryParam);
  }

  const parameters: OpenApiSchema[] = [];
  if (pathParam !== undefined) {
    parameters.push(pathParam);
  }
  parameters.push({
    name: WS_OP,
    in: "query",
    required: true,
    description: "The name of the operation being invoked.",
    schema: { type: "string", enum: [wsOp] },
  });
  parameters.push(...queryParams);

  const operation: OpenApiOperation = { tags: [resourceTypeId] };
  const summary = collectDocText(method);
  if (summary !== undefined) {
    operation.summary = summary.slice(0, 120);
    operation.description = summary;
  }
  const operationId = readAttr(method, "id");
  if (operationId !== undefined) {
    operation.operationId = operationId;
  }
  operation.parameters = parameters;
  if (formEncoded && Object.keys(bodyProperties).length > 0) {
    const bodySchema: OpenApiSchema = {
      type: "object",
      properties: bodyProperties,
    };
    if (bodyRequired.length > 0) {
      bodySchema.required = bodyRequired;
    }
    operation.requestBody = {
      required: true,
      content: { [FORM_MEDIA_TYPE]: { schema: bodySchema } },
    };
  }
  operation.responses = { "200": buildOkResponse(findResponseRef(method, schemas)) };
  return operation;
}
