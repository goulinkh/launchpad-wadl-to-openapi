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

/**
 * Example values for query/body params, keyed by param name.
 *
 * Used to pre-fill the "try it" form so a request is runnable out of the box.
 */
export const EXAMPLE_BY_PARAM: Record<string, string> = {
  name: "ubuntu",
  text: "ubuntu",
  email: "foo.bar@example.com",
  unique_name: "~launchpad/launchpad/master",
  url: "https://git.launchpad.net/launchpad",
  distribution: "ubuntu",
  distro_series: "noble",
  source_name: "bash",
  base_url: "https://bugzilla.example.com/",
};

/**
 * Example URL segments for entry path parameters, keyed by resource-type id.
 *
 * Entry URLs are assigned at runtime, so these are known-good real values that
 * make templated entry endpoints (e.g. `/{distribution}`) runnable.
 */
export const EXAMPLE_BY_RESOURCE: Record<string, string> = {
  person: "~launchpad",
  team: "~launchpad",
  distribution: "ubuntu",
  project: "launchpad",
  project_group: "launchpad-project",
  distro_series: "ubuntu/noble",
  archive: "ubuntu/+archive/primary",
  bug: "bugs/1",
  cve: "bugs/cve/2022-3000",
};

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

/** Appended to the info description to explain the path model. */
export const HYPERMEDIA_NOTE =
  "Generated from the Launchpad WADL description. Launchpad exposes a " +
  "hypermedia web service: resource URLs are discovered at runtime from the " +
  "service root and from links in other resources. Top-level collections use " +
  "their real service-root URLs; other resource types use a templated path " +
  "parameter (e.g. `/{branch}`) whose example is a real instance. Named " +
  "operations are invoked with a `ws.op` argument on the resource URL, and " +
  "each is exposed here as its own endpoint keyed by that value (e.g. " +
  "`/people?ws.op=find`) so it carries its own parameters and response schema. " +
  "Parameter examples are placeholders.";
