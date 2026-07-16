import type { WadlNode } from "#wadl";
import { FORM_MEDIA_TYPE, WS_OP } from "../constants.ts";
import buildParamSchema from "../param/buildParamSchema.ts";
import type { OpParams } from "../types.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Extract a named operation's parameters from its WADL request.
 *
 * Reads params from the request representation when present (POST operations
 * use a form-encoded representation) or directly from the request (GET
 * operations). The `ws.op` discriminator is excluded — it is added separately.
 * `formEncoded` reports whether the params belong in a form body rather than
 * the query string.
 */
export default function collectOpParams(method: WadlNode): OpParams {
  const request = firstChild(method.request as WadlNode | WadlNode[]);
  const representation =
    request !== undefined
      ? firstChild((request as WadlNode).representation as WadlNode | WadlNode[])
      : undefined;
  const formEncoded =
    representation !== undefined &&
    readAttr(representation, "mediaType") === FORM_MEDIA_TYPE;
  const source = (representation ?? request) as WadlNode | undefined;
  const sourceParams =
    source !== undefined ? toArray<WadlNode>(source.param as WadlNode[]) : [];
  const params = [];
  for (const param of sourceParams) {
    const name = readAttr(param, "name");
    if (name === undefined || name === WS_OP) {
      continue;
    }
    params.push({
      name,
      schema: buildParamSchema(param),
      required: readAttr(param, "required") === "true",
    });
  }
  return { params, formEncoded };
}
