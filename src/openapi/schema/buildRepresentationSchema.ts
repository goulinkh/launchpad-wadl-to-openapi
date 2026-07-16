import type { WadlNode } from "#wadl";
import buildParamSchema from "../param/buildParamSchema.ts";
import type { OpenApiSchema } from "../types.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Convert a WADL JSON `<representation>` into an OpenAPI object schema.
 *
 * Each `<param>` becomes a property; params whose JSONPath drills into
 * collection entries (`[*]`) describe links inside entries and are skipped.
 * Params marked `required="true"` populate the schema's `required` list.
 */
export default function buildRepresentationSchema(
  representation: WadlNode,
): OpenApiSchema {
  const properties: Record<string, OpenApiSchema> = {};
  const required: string[] = [];
  for (const param of toArray<WadlNode>(representation.param as WadlNode[])) {
    if ((readAttr(param, "path") ?? "").includes("[*]")) {
      continue;
    }
    const name = readAttr(param, "name");
    if (name === undefined) {
      continue;
    }
    properties[name] = buildParamSchema(param);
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
