/**
 * Convert an identifier into a short, human-readable title.
 *
 * Splits camelCase and snake_case/kebab-case into words, lowercases them, and
 * capitalizes the first letter, so an operation or resource name reads as a
 * concise title: `getByUniqueName` becomes "Get by unique name" and `bug_task`
 * becomes "Bug task". Returns an empty string unchanged.
 */
export default function humanizeIdentifier(identifier: string): string {
  const words = identifier
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  if (words.length === 0) {
    return "";
  }
  return words.charAt(0).toUpperCase() + words.slice(1);
}
