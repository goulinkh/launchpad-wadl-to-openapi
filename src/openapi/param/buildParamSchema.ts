import type { WadlNode } from "#wadl";
import { ENTRIES_PARAM, INTEGER_PARAM_NAMES } from "../constants.ts";
import type { OpenApiSchema } from "../types.ts";
import collectDocText from "../xml/collectDocText.ts";
import findRepresentationId from "../xml/findRepresentationId.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Convert a WADL `<param>` element into an OpenAPI schema fragment.
 *
 * A `<link>` becomes a URI string annotated with `x-lp-resource-type` naming
 * the linked resource type; an `<option>` set becomes a string enum; the
 * pagination params `total_size` and `start` become integers; `entries`
 * becomes an array of objects; everything else is a string. A `<doc>` child
 * becomes the schema description.
 */
export default function buildParamSchema(param: WadlNode): OpenApiSchema {
  const name = readAttr(param, "name");
  const options = toArray<WadlNode>(param.option as WadlNode[]);
  const schema: OpenApiSchema = {};
  if (param.link !== undefined) {
    schema.type = "string";
    schema.format = "uri";
    const link = firstChild(param.link as WadlNode | WadlNode[]);
    const target =
      link !== undefined && typeof link === "object"
        ? findRepresentationId(readAttr(link, "resource_type"))
        : undefined;
    if (target !== undefined) {
      schema["x-lp-resource-type"] = target;
    }
  } else if (options.length > 0) {
    schema.type = "string";
    schema.enum = options.map((option) => readAttr(option, "value"));
  } else if (name !== undefined && INTEGER_PARAM_NAMES[name] === true) {
    schema.type = "integer";
  } else if (name === ENTRIES_PARAM) {
    schema.type = "array";
    schema.items = { type: "object" };
  } else {
    schema.type = "string";
  }
  const description = collectDocText(param);
  if (description !== undefined) {
    schema.description = description;
  }
  return schema;
}
