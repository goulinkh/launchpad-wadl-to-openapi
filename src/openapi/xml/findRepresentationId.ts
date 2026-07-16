/**
 * Extract the representation id from a WADL href fragment.
 *
 * Hrefs point at a representation by fragment, e.g.
 * `https://api.launchpad.net/1.0/#branch-full` or `#branch-full`; this returns
 * the part after `#`, or undefined when the href has no fragment.
 */
export default function findRepresentationId(
  href: string | undefined,
): string | undefined {
  if (href === undefined || !href.includes("#")) {
    return undefined;
  }
  return href.split("#")[1];
}
