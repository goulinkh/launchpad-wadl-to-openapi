import { SCALAR_CDN_URL, SCALAR_PROXY_URL } from "./constants.ts";
import type { SiteSource } from "./types.ts";

/**
 * Render the static Scalar API reference page for one or more OpenAPI sources.
 *
 * Produces a self-contained HTML document that loads the Scalar API reference
 * from its CDN and mounts it with the given sources — each a version the reader
 * can switch between. A `proxyUrl` is set so "try it" requests reach
 * api.launchpad.net despite it sending no CORS headers. The config is
 * JSON-encoded with `</` escaped so it cannot terminate the inline `<script>`;
 * the title is HTML-escaped.
 */
export default function renderIndexHtml(
  sources: SiteSource[],
  title: string,
): string {
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const config = JSON.stringify(
    { proxyUrl: SCALAR_PROXY_URL, sources },
    null,
    2,
  ).replace(/<\//g, "<\\/");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeTitle}</title>
  </head>
  <body>
    <div id="app"></div>
    <script src="${SCALAR_CDN_URL}"></script>
    <script>
      Scalar.createApiReference('#app', ${config})
    </script>
  </body>
</html>
`;
}
