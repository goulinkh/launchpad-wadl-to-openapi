import type { WadlNode } from "#wadl";
import { FORM_MEDIA_TYPE, WS_OP } from "../constants.ts";
import buildParamExample from "../param/buildParamExample.ts";
import type { OpenApiOperation, OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import buildOkResponse from "./buildOkResponse.ts";
import collectOpParams from "./collectOpParams.ts";
import findMethodWsOp from "./findMethodWsOp.ts";
import findResponseRef from "./findResponseRef.ts";

/** Inputs for building a resource's merged POST operation. */
interface MergedPostArgs {
  resourceTypeId: string;
  /** Named POST operations (each has a fixed `ws.op`). */
  namedMethods: WadlNode[];
  pathParam: OpenApiSchema | undefined;
  resourceTypeDoc: string | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Build one POST operation covering a resource's named POST operations.
 *
 * Launchpad invokes POST operations by sending a form-encoded body to the
 * resource URL with a `ws.op` field selecting the operation. They are merged
 * into a single `application/x-www-form-urlencoded` request body whose required
 * `ws.op` field is an enum of the operations, plus the union of their fields as
 * optional. The description lists each operation, and fields carry placeholder
 * examples so the request is runnable.
 */
export default function buildMergedPost(args: MergedPostArgs): OpenApiOperation {
  const { resourceTypeId, namedMethods, pathParam, schemas } = args;
  const operation: OpenApiOperation = { tags: [resourceTypeId] };
  if (args.resourceTypeDoc !== undefined) {
    operation.summary = args.resourceTypeDoc.slice(0, 120);
  }
  operation.operationId = `${resourceTypeId}-post`;
  if (pathParam !== undefined) {
    operation.parameters = [pathParam];
  }

  const opNames = namedMethods.map((method) => findMethodWsOp(method) ?? "");
  const properties: Record<string, OpenApiSchema> = {
    [WS_OP]: {
      type: "string",
      description: "The named operation to invoke.",
      enum: opNames,
      example: opNames[0],
    },
  };
  const seen = new Set<string>([WS_OP]);
  const opSummaries: string[] = [];
  for (const method of namedMethods) {
    const wsOp = findMethodWsOp(method) ?? "";
    const { params } = collectOpParams(method);
    const doc = collectDocText(method);
    opSummaries.push(
      `- \`ws.op=${wsOp}\`(${params.map((p) => p.name).join(", ")})` +
        (doc !== undefined ? `: ${doc}` : ""),
    );
    for (const param of params) {
      if (seen.has(param.name)) {
        continue;
      }
      seen.add(param.name);
      const schema = { ...param.schema };
      schema.example = buildParamExample(param.name, param.schema);
      properties[param.name] = schema;
    }
  }
  operation.description = `Named POST operations (select with the \`ws.op\` field):\n${opSummaries.join("\n")}`;

  operation.requestBody = {
    required: true,
    content: {
      [FORM_MEDIA_TYPE]: {
        schema: { type: "object", properties, required: [WS_OP] },
      },
    },
  };
  operation.responses = {
    "200": buildOkResponse(findResponseRef(namedMethods[0] as WadlNode, schemas)),
  };
  return operation;
}
