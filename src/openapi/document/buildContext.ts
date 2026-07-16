import type { WadlApplication, WadlNode } from "#wadl";
import {
  COLLECTION_LINK_SUFFIXES,
  SERVICE_ROOT_REPRESENTATION,
} from "../constants.ts";
import buildSchemas from "../schema/buildSchemas.ts";
import type { ConversionContext } from "../types.ts";
import findRepresentationId from "../xml/findRepresentationId.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Index a parsed WADL application into a ConversionContext.
 *
 * Collects representations and resource types by id, derives the top-level
 * collection path segments from the service-root links, and builds the
 * component schemas once so the path builders can reuse them.
 */
export default function buildContext(
  application: WadlApplication,
): ConversionContext {
  const representations: Record<string, WadlNode> = {};
  for (const rep of toArray<WadlNode>(application.representation as WadlNode[])) {
    const id = readAttr(rep, "id");
    if (id !== undefined) {
      representations[id] = rep;
    }
  }
  const resourceTypes: Record<string, WadlNode> = {};
  for (const rt of toArray<WadlNode>(application.resource_type as WadlNode[])) {
    const id = readAttr(rt, "id");
    if (id !== undefined) {
      resourceTypes[id] = rt;
    }
  }
  return {
    representations,
    resourceTypes,
    toplevel: buildToplevel(representations[SERVICE_ROOT_REPRESENTATION]),
    schemas: buildSchemas(representations),
  };
}

/**
 * Map resource-type id to concrete path segment from service-root links.
 *
 * Each service-root param links to a collection/entry resource type; the
 * segment is the param name with a `_collection_link` or `_link` suffix
 * removed.
 */
function buildToplevel(
  serviceRoot: WadlNode | undefined,
): Record<string, string> {
  const toplevel: Record<string, string> = {};
  if (serviceRoot === undefined) {
    return toplevel;
  }
  for (const param of toArray<WadlNode>(serviceRoot.param as WadlNode[])) {
    const link = firstChild(param.link as WadlNode | WadlNode[]);
    if (link === undefined || typeof link !== "object") {
      continue;
    }
    const target = findRepresentationId(readAttr(link, "resource_type"));
    if (target === undefined) {
      continue;
    }
    let segment = readAttr(param, "name") ?? "";
    for (const suffix of COLLECTION_LINK_SUFFIXES) {
      if (segment.endsWith(suffix)) {
        segment = segment.slice(0, -suffix.length);
        break;
      }
    }
    toplevel[target] = segment;
  }
  return toplevel;
}
