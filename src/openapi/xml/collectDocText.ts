import type { WadlNode } from "#wadl";
import firstChild from "./firstChild.ts";

/**
 * Extract collapsed plain-text documentation from a node's `doc` child.
 *
 * Recursively gathers every text node beneath the `<doc>` element — attribute
 * keys (prefixed `@_`) are skipped — joins them with spaces, and collapses runs
 * of whitespace. Returns undefined when the node has no documentation text.
 */
export default function collectDocText(node: unknown): string | undefined {
  const doc = firstChild((node as WadlNode | undefined)?.doc as unknown);
  if (doc === undefined) {
    return undefined;
  }
  const parts: string[] = [];
  gather(doc, parts);
  const text = parts.join(" ").replace(/\s+/g, " ").trim();
  return text.length > 0 ? text : undefined;
}

/** Depth-first walk collecting string/number leaves into `out`. */
function gather(node: unknown, out: string[]): void {
  if (node === null || node === undefined) {
    return;
  }
  if (typeof node === "string" || typeof node === "number") {
    out.push(String(node));
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      gather(item, out);
    }
    return;
  }
  if (typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("@_")) {
        continue;
      }
      gather(value, out);
    }
  }
}
