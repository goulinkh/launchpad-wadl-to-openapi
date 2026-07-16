export const OPENAPI_VERSION = "3.0.3";

export const API_TITLE = "Launchpad Web Service API";

export const JSON_MEDIA_TYPE = "application/json";

export const FORM_MEDIA_TYPE = "application/x-www-form-urlencoded";

export const WS_OP = "ws.op";

export const SERVICE_ROOT_TYPE = "service-root";

export const SERVICE_ROOT_REPRESENTATION = "service-root-json";

export const PAGE_RESOURCE_SUFFIX = "-page-resource";

export const ENTRIES_PARAM = "entries";

export const ABOUT_SERVICE_DOC = "About this service";

/** Suffixes stripped from service-root link names to derive a path segment. */
export const COLLECTION_LINK_SUFFIXES = ["_collection_link", "_link"] as const;

/** Resource types described specially by lazr.restful, excluded from paths. */
export const SPECIAL_RESOURCE_TYPES: Record<string, true> = {
  "service-root": true,
  HostedFile: true,
  ScalarValue: true,
};

/** HTTP methods accepted when translating WADL methods into operations. */
export const VALID_HTTP_METHODS: Record<string, true> = {
  get: true,
  put: true,
  post: true,
  delete: true,
  patch: true,
  head: true,
  options: true,
  trace: true,
};

/** Pagination params that carry integers rather than strings. */
export const INTEGER_PARAM_NAMES: Record<string, true> = {
  total_size: true,
  start: true,
};

/** Appended to the info description to explain the hypermedia path model. */
export const HYPERMEDIA_NOTE =
  "Generated from the Launchpad WADL description. Launchpad exposes a " +
  "hypermedia web service: resource URLs are discovered at runtime from the " +
  "service root and from links in other resources. Templated path parameters " +
  "(e.g. `/{branch}`) stand for the runtime URL path of a resource of that " +
  "type. Named operations are invoked by sending the documented HTTP method " +
  "to the resource URL with a `ws.op` query argument; each is shown here as a " +
  "sub-path for uniqueness.";
