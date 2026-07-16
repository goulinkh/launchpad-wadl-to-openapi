/**
 * Coerce a possibly-undefined, single, or array value into an array.
 *
 * fast-xml-parser yields a single object for a lone child and an array for
 * repeated children; callers use this to iterate either shape uniformly.
 */
export default function toArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}
