/**
 * Build the reference-site title for a Launchpad instance.
 *
 * Deployments for several instances are published side by side (production at
 * the Pages root, qastaging under its own subdirectory) from identically named
 * spec files, so the instance host is the only thing that distinguishes one
 * from the other in a browser tab, a bookmark, or a search result. It is
 * always named — never elided for production.
 */
export default function siteTitle(instance: string): string {
  return `Launchpad Web Service API (${instance}) \u2014 Reference`;
}
