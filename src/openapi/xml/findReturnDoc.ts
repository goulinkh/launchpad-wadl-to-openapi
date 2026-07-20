import type { WadlNode } from "#wadl";
import collectDocText from "./collectDocText.ts";

const RETURN_FIELD_PATTERN =
  /\breturn:(.*?)(?=\s+(?:(?:param|type|raises?)\s+[^:]+|rtype):|$)/i;

/**
 * Find the return-field text in a WADL method's documentation.
 *
 * WADL parsing flattens XHTML field-list markup to ordered plain text. This
 * captures the `return:` value up to the next recognised field label.
 */
export default function findReturnDoc(method: WadlNode): string | undefined {
  const doc = collectDocText(method);
  if (doc === undefined) {
    return undefined;
  }
  const returnDoc = RETURN_FIELD_PATTERN.exec(doc)?.[1]?.trim();
  return returnDoc === undefined || returnDoc.length === 0 ? undefined : returnDoc;
}
