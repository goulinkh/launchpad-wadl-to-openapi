/**
 * Return the first element of a possibly-array value, or the value itself.
 *
 * Mirrors {@link toArray} for callers that need only the first matching child
 * regardless of whether fast-xml-parser produced a single node or an array.
 */
export default function firstChild<T>(
  value: T | T[] | undefined | null,
): T | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }
  return Array.isArray(value) ? value[0] : value;
}
