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
  distroseries: "noble",
  distro_arch_series: "amd64",
  source_name: "bash",
  sourcepackagename: "bash",
  base_url: "https://bugzilla.example.com/",
  owner: "~launchpad",
  person: "~launchpad",
  project: "launchpad",
  target: "launchpad",
  id: "1",
  question_id: "1",
  bug_id: "1",
  name_or_version: "noble",
};

/**
 * Example URL segments for entry path parameters, keyed by resource-type id.
 *
 * Entry URLs are assigned at runtime, so these are known-good real values
 * (verified against api.launchpad.net) that make common templated entry
 * endpoints (e.g. `/{distribution}`) runnable out of the box. Resource types
 * absent from this map are emitted as editable placeholder paths with no seeded
 * default (see `buildResourcePath`), since they have no stable standalone URL.
 */
export const EXAMPLE_BY_RESOURCE: Record<string, string> = {
  distribution: "ubuntu",
  project: "launchpad",
  project_group: "launchpad-project",
  project_series: "launchpad/trunk",
  team: "~launchpad",
  distro_series: "ubuntu/noble",
  distro_arch_series: "ubuntu/noble/amd64",
  archive: "ubuntu/+archive/primary",
  distribution_source_package: "ubuntu/+source/bash",
  source_package: "ubuntu/noble/+source/bash",
  packageset: "package-sets/ubuntu/noble/core",
  processor: "+processors/amd64",
  bug: "bugs/1",
  cve: "bugs/cve/2014-0160",
  git_repository: "~launchpad/launchpad/+git/launchpad",
  git_ref: "~launchpad/launchpad/+git/launchpad/+ref/master",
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
  "their real service-root URLs; other resource types are shown at a real " +
  "example instance URL (e.g. `/ubuntu/+archive/primary`) so requests resolve " +
  "as sent. Named " +
  "operations are invoked with a `ws.op` argument on the resource URL, and " +
  "each is exposed here as its own endpoint keyed by that value (e.g. " +
  "`/people?ws.op=find`) so it carries its own parameters and response schema. " +
  "Parameter examples are placeholders.";
