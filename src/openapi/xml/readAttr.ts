import type { WadlNode } from "#wadl";

/**
 * Read an XML attribute from a parsed WADL node.
 *
 * fast-xml-parser stores attributes under an `@_` prefix; this centralises
 * that convention and coerces the value to a string. Returns undefined when
 * the node is not an object or the attribute is absent.
 */
export default function readAttr(
  node: unknown,
  name: string,
): string | undefined {
  if (node === null || typeof node !== "object") {
    return undefined;
  }
  const value = (node as WadlNode)[`@_${name}`];
  return value === undefined ? undefined : String(value);
}
