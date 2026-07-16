import type { WadlNode } from "#wadl";
import { WS_OP } from "../constants.ts";
import buildParamExample from "../param/buildParamExample.ts";
import type { OpenApiOperation, OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import readAttr from "../xml/readAttr.ts";
import buildOkResponse from "./buildOkResponse.ts";
import collectOpParams from "./collectOpParams.ts";
import findMethodWsOp from "./findMethodWsOp.ts";
import findResponseRef from "./findResponseRef.ts";

/** Inputs for building a resource's merged GET operation. */
interface MergedGetArgs {
  resourceTypeId: string;
  /** The standard list/read GET (no `ws.op`), if the resource has one. */
  standardGet: WadlNode | undefined;
  /** Named GET operations (each has a fixed `ws.op`). */
  namedMethods: WadlNode[];
  /** Path parameter for templated (non-top-level) resources. */
  pathParam: OpenApiSchema | undefined;
  resourceTypeDoc: string | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Build one GET operation covering a resource's standard read and named GETs.
 *
 * Launchpad serves the standard GET and every named GET operation from the same
 * URL, distinguished by a `ws.op` query argument. OpenAPI cannot key two GETs
 * on one path, so they are merged: `ws.op` is an enum of the named operations
 * (required only when there is no standard GET), and the union of their query
 * parameters is added as optional. The description lists each named operation
 * so the reference still shows what the rendered WADL docs show. Each parameter
 * carries a placeholder example so the request is runnable.
 */
export default function buildMergedGet(args: MergedGetArgs): OpenApiOperation {
  const { resourceTypeId, standardGet, namedMethods, pathParam, schemas } = args;
  const operation: OpenApiOperation = { tags: [resourceTypeId] };
  if (args.resourceTypeDoc !== undefined) {
    operation.summary = args.resourceTypeDoc.slice(0, 120);
  }
  operation.operationId =
    (standardGet !== undefined ? readAttr(standardGet, "id") : undefined) ??
    `${resourceTypeId}-get`;

  const parameters: OpenApiSchema[] = [];
  if (pathParam !== undefined) {
    parameters.push(pathParam);
  }

  const descriptionParts: string[] = [];
  const standardDoc =
    standardGet !== undefined ? collectDocText(standardGet) : undefined;
  if (standardDoc !== undefined) {
    descriptionParts.push(standardDoc);
  } else if (standardGet !== undefined) {
    descriptionParts.push("Response contains the default representation.");
  }

  if (namedMethods.length > 0) {
    const opNames = namedMethods.map((method) => findMethodWsOp(method) ?? "");
    const wsOpParam: OpenApiSchema = {
      name: WS_OP,
      in: "query",
      required: standardGet === undefined,
      description: "The named operation to invoke.",
      schema: { type: "string", enum: opNames },
    };
    if (standardGet === undefined && opNames[0] !== undefined) {
      wsOpParam.example = opNames[0];
    }
    parameters.push(wsOpParam);

    const seen = new Set<string>();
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
        const paramDescription = schema.description;
        delete schema.description;
        const queryParam: OpenApiSchema = {
          name: param.name,
          in: "query",
          required: false,
        };
        if (typeof paramDescription === "string") {
          queryParam.description = paramDescription;
        }
        queryParam.schema = schema;
        queryParam.example = buildParamExample(param.name, param.schema);
        parameters.push(queryParam);
      }
    }
    descriptionParts.push(
      `Named GET operations (select with the \`ws.op\` query argument):\n${opSummaries.join("\n")}`,
    );
  }

  if (parameters.length > 0) {
    operation.parameters = parameters;
  }
  if (descriptionParts.length > 0) {
    operation.description = descriptionParts.join("\n\n");
  }

  const responseSource = standardGet ?? namedMethods[0];
  const responseRef =
    responseSource !== undefined
      ? findResponseRef(responseSource, schemas)
      : undefined;
  operation.responses = { "200": buildOkResponse(responseRef) };
  return operation;
}
