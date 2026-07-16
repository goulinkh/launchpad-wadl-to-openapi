export const SCALAR_CDN_URL =
  "https://cdn.jsdelivr.net/npm/@scalar/api-reference";

/**
 * Scalar's CORS proxy.
 *
 * api.launchpad.net sends no CORS headers, so browser "try it" requests from
 * the published site are blocked; routing them through Scalar's proxy relays
 * the request server-side and returns the response with CORS headers.
 */
export const SCALAR_PROXY_URL = "https://proxy.scalar.com";

export const SITE_TITLE = "Launchpad Web Service API \u2014 Reference";

export const INDEX_FILENAME = "index.html";
