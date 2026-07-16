import type { WadlNode } from "#wadl";
import { FORM_MEDIA_TYPE } from "../constants.ts";
import buildParamExample from "../param/buildParamExample.ts";
import type { OpenApiOperation, OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import readAttr from "../xml/readAttr.ts";
import buildOkResponse from "./buildOkResponse.ts";
import collectOpParams from "./collectOpParams.ts";
import findResponseRef from "./findResponseRef.ts";
import humanizeIdentifier from "./humanizeIdentifier.ts";

/** Inputs for building one named operation's OpenAPI operation. */
interface NamedOperationArgs {
  method: WadlNode;
  wsOp: string;
  resourceTypeId: string;
  /** Path parameter for templated (non-top-level) resources. */
  pathParam: OpenApiSchema | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Build an OpenAPI operation for one named Launchpad operation (`ws.op`).
 *
 * The `ws.op` selector is carried in the path key (e.g. `/people?ws.op=find`),
 * so it is not repeated as a parameter here (which would duplicate it in the
 * request URL). GET operation parameters become query parameters; POST
 * operation parameters become an `application/x-www-form-urlencoded` request
 * body. The response uses the operation's own representation, so each named
 * endpoint carries its correct response schema. Parameters get placeholder
 * examples so the request is runnable.
 */
export default function buildNamedOperation(
  args: NamedOperationArgs,
): OpenApiOperation {
  const { method, wsOp, resourceTypeId, pathParam, schemas } = args;
  const operation: OpenApiOperation = { tags: [resourceTypeId] };
  operation.summary = humanizeIdentifier(wsOp);
  const doc = collectDocText(method);
  if (doc !== undefined) {
    operation.description = doc;
  }
  operation.operationId = readAttr(method, "id") ?? `${resourceTypeId}-${wsOp}`;

  const { params, formEncoded } = collectOpParams(method);
  const parameters: OpenApiSchema[] = [];
  if (pathParam !== undefined) {
    parameters.push(pathParam);
  }

  if (formEncoded) {
    const properties: Record<string, OpenApiSchema> = {};
    const required: string[] = [];
    for (const param of params) {
      const schema = { ...param.schema };
      if (param.required) {
        schema.example = buildParamExample(param.name, param.schema);
        required.push(param.name);
      }
      properties[param.name] = schema;
    }
    if (Object.keys(properties).length > 0) {
      const bodySchema: OpenApiSchema = { type: "object", properties };
      if (required.length > 0) {
        bodySchema.required = required;
      }
      operation.requestBody = {
        required: required.length > 0,
        content: { [FORM_MEDIA_TYPE]: { schema: bodySchema } },
      };
    }
  } else {
    for (const param of params) {
      const schema = { ...param.schema };
      const description = schema.description;
      delete schema.description;
      const queryParam: OpenApiSchema = {
        name: param.name,
        in: "query",
        required: param.required,
      };
      if (typeof description === "string") {
        queryParam.description = description;
      }
      queryParam.schema = schema;
      if (param.required) {
        queryParam.example = buildParamExample(param.name, param.schema);
      }
      parameters.push(queryParam);
    }
  }

  if (parameters.length > 0) {
    operation.parameters = parameters;
  }
  operation.responses = { "200": buildOkResponse(findResponseRef(method, schemas)) };
  return operation;
}
