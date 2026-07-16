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
 * collection path segments, and builds the component schemas once so the path
 * builders can reuse them. When `serviceRootLinks` (the runtime service-root
 * JSON link map) and `baseUrl` are supplied, the concrete URL of each
 * collection is used; otherwise the segment falls back to the link name.
 */
export default function buildContext(
  application: WadlApplication,
  serviceRootLinks?: Record<string, string>,
  baseUrl?: string,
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
    toplevel: buildToplevel(
      representations[SERVICE_ROOT_REPRESENTATION],
      serviceRootLinks,
      baseUrl,
    ),
    schemas: buildSchemas(representations),
  };
}

/**
 * Map resource-type id to concrete path segment from service-root links.
 *
 * Prefers the real URL from the runtime service-root JSON (`links[name]`)
 * relative to `baseUrl`, since Launchpad serves collections at irregular paths
 * (e.g. `distributions` at `/distros`, `countries` at `/+countries`). Falls
 * back to the link name with a `_collection_link`/`_link` suffix removed when
 * no usable URL is available.
 */
function buildToplevel(
  serviceRoot: WadlNode | undefined,
  links: Record<string, string> | undefined,
  baseUrl: string | undefined,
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
    const name = readAttr(param, "name") ?? "";
    let segment = name;
    for (const suffix of COLLECTION_LINK_SUFFIXES) {
      if (name.endsWith(suffix)) {
        segment = name.slice(0, -suffix.length);
        break;
      }
    }
    const real = links?.[name];
    if (real !== undefined && baseUrl !== undefined && real.startsWith(baseUrl)) {
      const relative = real
        .slice(baseUrl.length)
        .replace(/^\//, "")
        .replace(/\/$/, "");
      if (relative !== "" && !relative.startsWith("#")) {
        segment = relative;
      }
    }
    toplevel[target] = segment;
  }
  return toplevel;
}
