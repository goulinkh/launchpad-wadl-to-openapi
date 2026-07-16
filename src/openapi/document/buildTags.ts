import type { OpenApiPathItem } from "../types.ts";

/**
 * Collect the sorted, de-duplicated set of operation tags for the document.
 *
 * Each operation is tagged with its resource-type id; this gathers them across
 * every path so the reference UI can group operations by resource type.
 */
export default function buildTags(
  paths: Record<string, OpenApiPathItem>,
): Array<{ name: string }> {
  const seen = new Set<string>();
  for (const item of Object.values(paths)) {
    for (const operation of Object.values(item)) {
      for (const tag of (operation.tags as string[] | undefined) ?? []) {
        seen.add(tag);
      }
    }
  }
  return [...seen].sort().map((name) => ({ name }));
}
