import type { WadlNode } from "#wadl";
import { WS_OP } from "../constants.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import toArray from "../xml/toArray.ts";

/**
 * Return the fixed `ws.op` value when a WADL method is a named operation.
 *
 * Named operations carry a `<param name="ws.op" fixed="...">` inside their
 * request — either directly or nested in a representation. Standard HTTP
 * methods have no such param and yield undefined.
 */
export default function findMethodWsOp(method: WadlNode): string | undefined {
  const request = firstChild(method.request as WadlNode | WadlNode[]);
  if (request === undefined) {
    return undefined;
  }
  const direct = toArray<WadlNode>((request as WadlNode).param as WadlNode[]);
  const nested = toArray<WadlNode>(
    (request as WadlNode).representation as WadlNode[],
  ).flatMap((rep) => toArray<WadlNode>(rep.param as WadlNode[]));
  for (const param of [...direct, ...nested]) {
    if (readAttr(param, "name") === WS_OP) {
      return readAttr(param, "fixed");
    }
  }
  return undefined;
}
