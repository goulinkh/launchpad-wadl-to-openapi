import type { WadlNode } from "#wadl";
import { ENTRIES_PARAM } from "../constants.ts";
import buildParamSchema from "../param/buildParamSchema.ts";
import type { OpenApiSchema } from "../types.ts";
import findRepresentationId from "../xml/findRepresentationId.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/** JSONPath of the entry self-link param that identifies the entry type. */
const ENTRY_SELF_LINK_PATH = "$['entries'][*]['self_link']";

/**
 * Resolve the `entries` array item schema from the `entries[*].self_link` link.
 *
 * A collection page describes its entries only through `[*]` link params; the
 * `self_link` one names the entry resource type via `resource_type`. That
 * type's `-full` representation is the entry schema, so the entries array can
 * reference it instead of a generic object. Returns a `$ref` when that schema
 * exists, otherwise undefined (the caller keeps the generic object fallback).
 */
function findEntryItemsRef(
  params: WadlNode[],
  schemaIds: Record<string, true>,
): OpenApiSchema | undefined {
  for (const param of params) {
    if (readAttr(param, "path") !== ENTRY_SELF_LINK_PATH) {
      continue;
    }
    const link = firstChild(param.link as WadlNode | WadlNode[]);
    if (link === undefined || typeof link !== "object") {
      return undefined;
    }
    const entryType = findRepresentationId(readAttr(link, "resource_type"));
    const fullId = entryType === undefined ? undefined : `${entryType}-full`;
    return fullId !== undefined && schemaIds[fullId] === true
      ? { $ref: `#/components/schemas/${fullId}` }
      : undefined;
  }
  return undefined;
}

/**
 * Convert a WADL JSON `<representation>` into an OpenAPI object schema.
 *
 * Each `<param>` becomes a property; params whose JSONPath drills into
 * collection entries (`[*]`) describe links inside entries and are skipped. The
 * `entries` array is typed as items referencing the entry type's `-full` schema
 * (resolved from the `entries[*].self_link` link), so generated types are
 * specific instead of `unknown`; it falls back to a generic object only when
 * the entry type cannot be resolved. Params marked `required="true"` populate
 * the schema's `required` list.
 */
export default function buildRepresentationSchema(
  representation: WadlNode,
  schemaIds: Record<string, true>,
): OpenApiSchema {
  const params = toArray<WadlNode>(representation.param as WadlNode[]);
  const entryItemsRef = findEntryItemsRef(params, schemaIds);
  const properties: Record<string, OpenApiSchema> = {};
  const required: string[] = [];
  for (const param of params) {
    if ((readAttr(param, "path") ?? "").includes("[*]")) {
      continue;
    }
    const name = readAttr(param, "name");
    if (name === undefined) {
      continue;
    }
    const property = buildParamSchema(param);
    if (name === ENTRIES_PARAM && entryItemsRef !== undefined) {
      property.items = entryItemsRef;
    }
    properties[name] = property;
    if (readAttr(param, "required") === "true") {
      required.push(name);
    }
  }
  const schema: OpenApiSchema = { type: "object" };
  if (Object.keys(properties).length > 0) {
    schema.properties = properties;
  }
  if (required.length > 0) {
    schema.required = required;
  }
  return schema;
}
