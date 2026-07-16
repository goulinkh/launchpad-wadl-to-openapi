/**
 * Shared types for the WADL domain.
 *
 * A parsed WADL document is an untyped tree produced by fast-xml-parser. These
 * aliases give the tree a stable name across the domain without pretending to
 * model every element and attribute, which vary widely across resource types.
 */

/** A single parsed WADL/XML element: attributes are prefixed with `@_`. */
export type WadlNode = Record<string, unknown>;

/** The root `<application>` element of a parsed WADL document. */
export type WadlApplication = WadlNode;
