/**
 * Shared types for the site domain.
 *
 * `SiteSource` is the Scalar UI's view of a spec (a title and a URL to load);
 * `SiteSpec` is the builder's view (a version, a filename to write, and the
 * rendered content). Keeping both here documents the boundary between what is
 * written to disk and what the reference UI consumes.
 */

/** A selectable OpenAPI source shown in the Scalar reference UI. */
export interface SiteSource {
  title: string;
  url: string;
}

/** A rendered spec to publish: version label, output filename, and content. */
export interface SiteSpec {
  version: string;
  filename: string;
  content: string;
}
