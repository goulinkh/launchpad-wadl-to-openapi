import type { WadlApplication, WadlNode } from "#wadl";
import { ABOUT_SERVICE_DOC, API_TITLE, HYPERMEDIA_NOTE } from "../constants.ts";
import collectDocText from "../xml/collectDocText.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Build the OpenAPI `info` object from the WADL application documentation.
 *
 * The "About this service" doc leads the description; other titled docs follow
 * as bold-titled sections, and the hypermedia note is always appended. The
 * resolved API version is used verbatim as `info.version`.
 */
export default function buildInfo(
  application: WadlApplication,
  version: string,
): Record<string, unknown> {
  const descriptionParts: string[] = [];
  for (const doc of toArray<WadlNode>(application.doc as WadlNode[])) {
    const body = collectDocText({ doc });
    if (body === undefined) {
      continue;
    }
    const title = readAttr(doc, "title");
    if (title === ABOUT_SERVICE_DOC) {
      descriptionParts.unshift(body);
    } else if (title !== undefined) {
      descriptionParts.push(`**${title}**\n\n${body}`);
    }
  }
  descriptionParts.push(HYPERMEDIA_NOTE);
  return {
    title: API_TITLE,
    version,
    description: descriptionParts.join("\n\n"),
  };
}
