export const SCALAR_CDN_URL =
  "https://cdn.jsdelivr.net/npm/@scalar/api-reference";

/**
 * Scalar's CORS proxy.
 *
 * The Launchpad API sends no CORS headers, so browser "try it" requests from
 * the published site are blocked; routing them through Scalar's proxy relays
 * the request server-side and returns the response with CORS headers.
 */
export const SCALAR_PROXY_URL = "https://proxy.scalar.com";

export const INDEX_FILENAME = "index.html";
