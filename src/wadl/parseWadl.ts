import { Result } from "better-result";
import { XMLParser } from "fast-xml-parser";
import { WADL_ARRAY_TAGS } from "./constants.ts";
import { WadlParseError } from "./errors.ts";
import type { WadlApplication, WadlNode } from "./types.ts";

/**
 * Parse a Launchpad WADL XML string into its `<application>` element tree.
 *
 * Before parsing, the internal DTD subset (which defines only the non-standard
 * `nbsp` entity) is stripped, `&nbsp;` is replaced with a space, and the xhtml
 * markup inside every `<wadl:doc>` is flattened to ordered plain text — the
 * parser does not preserve document order across mixed content, so it is
 * collapsed here on the raw string where order is intact. Returns a
 * `WadlParseError` when the input is not valid WADL.
 */
export default function parseWadl(
  xml: string,
): Result<WadlApplication, WadlParseError> {
  const cleaned = xml
    .replace(/<!DOCTYPE[\s\S]*?\]>/, "")
    .replace(/&nbsp;/g, " ")
    .replace(
      /(<wadl:doc\b[^>]*>)([\s\S]*?)(<\/wadl:doc>)/g,
      (_match, open: string, inner: string, close: string) =>
        `${open}${inner.replace(/<[^>]+>/g, " ")}${close}`,
    );
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true,
    parseTagValue: false,
    parseAttributeValue: false,
    trimValues: true,
    processEntities: true,
    isArray: (name) => WADL_ARRAY_TAGS[name] === true,
  });
  return Result.try({
    try: () => parser.parse(cleaned) as WadlNode,
    catch: (cause) =>
      new WadlParseError({
        message: `Not a valid WADL document: ${cause instanceof Error ? cause.message : String(cause)}`,
        cause,
      }),
  }).andThen((parsed) => {
    const application = parsed.application as WadlApplication | undefined;
    if (application === undefined) {
      return Result.err(
        new WadlParseError({
          message: "Not a valid WADL document: missing <application> root element",
        }),
      );
    }
    return Result.ok(application);
  });
}
