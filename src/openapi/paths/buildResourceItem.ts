import type { WadlNode } from "#wadl";
import { VALID_HTTP_METHODS } from "../constants.ts";
import type { OpenApiPathItem, OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";
import buildMergedGet from "./buildMergedGet.ts";
import buildMergedPost from "./buildMergedPost.ts";
import buildStandardOperation from "./buildStandardOperation.ts";
import findMethodWsOp from "./findMethodWsOp.ts";

/** Inputs for assembling one resource type's path item. */
interface ResourceItemArgs {
  resourceTypeId: string;
  resourceType: WadlNode;
  /** Path parameter for templated (non-top-level) resources. */
  pathParam: OpenApiSchema | undefined;
  schemas: Record<string, OpenApiSchema>;
}

/**
 * Assemble the OpenAPI path item for one WADL resource type.
 *
 * Methods are classified so they map onto correct, callable URLs: the standard
 * read and all named GET operations merge into one GET (via `ws.op`), named
 * POST operations merge into one POST, and PUT/PATCH/DELETE become their own
 * operations. This mirrors how Launchpad overloads a single resource URL.
 */
export default function buildResourceItem(
  args: ResourceItemArgs,
): OpenApiPathItem {
  const { resourceTypeId, resourceType, pathParam, schemas } = args;
  const resourceTypeDoc = collectDocText(resourceType);
  let standardGet: WadlNode | undefined;
  const namedGet: WadlNode[] = [];
  const namedPost: WadlNode[] = [];
  const writeMethods: Array<{ method: WadlNode; httpMethod: string }> = [];
  for (const method of toArray<WadlNode>(resourceType.method as WadlNode[])) {
    const httpMethod = (readAttr(method, "name") ?? "").toLowerCase();
    if (VALID_HTTP_METHODS[httpMethod] !== true) {
      continue;
    }
    const wsOp = findMethodWsOp(method);
    if (httpMethod === "get") {
      if (wsOp === undefined) {
        standardGet = method;
      } else {
        namedGet.push(method);
      }
    } else if (httpMethod === "post" && wsOp !== undefined) {
      namedPost.push(method);
    } else if (
      httpMethod === "put" ||
      httpMethod === "patch" ||
      httpMethod === "delete"
    ) {
      writeMethods.push({ method, httpMethod });
    }
  }

  const item: OpenApiPathItem = {};
  if (standardGet !== undefined || namedGet.length > 0) {
    item.get = buildMergedGet({
      resourceTypeId,
      standardGet,
      namedMethods: namedGet,
      pathParam,
      resourceTypeDoc,
      schemas,
    });
  }
  if (namedPost.length > 0) {
    item.post = buildMergedPost({
      resourceTypeId,
      namedMethods: namedPost,
      pathParam,
      resourceTypeDoc,
      schemas,
    });
  }
  for (const { method, httpMethod } of writeMethods) {
    item[httpMethod] = buildStandardOperation({
      method,
      httpMethod,
      resourceTypeId,
      resourceTypeDoc,
      pathParam,
      schemas,
    });
  }
  return item;
}
