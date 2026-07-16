import type { WadlNode } from "#wadl";
import buildSchemaRef from "../ref/buildSchemaRef.ts";
import type { OpenApiSchema } from "../types.ts";
import findRepresentationId from "../xml/findRepresentationId.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Find the JSON response body schema `$ref` for a WADL method.
 *
 * Scans the method's `<response>` representations for the first whose href
 * points at a known component schema. Returns undefined when the method has no
 * JSON response body.
 */
export default function findResponseRef(
  method: WadlNode,
  schemas: Record<string, OpenApiSchema>,
): OpenApiSchema | undefined {
  const response = firstChild(method.response as WadlNode | WadlNode[]);
  if (response === undefined) {
    return undefined;
  }
  for (const rep of toArray<WadlNode>(
    (response as WadlNode).representation as WadlNode[],
  )) {
    const ref = buildSchemaRef(
      schemas,
      findRepresentationId(readAttr(rep, "href")),
    );
    if (ref !== undefined) {
      return ref;
    }
  }
  return undefined;
}
