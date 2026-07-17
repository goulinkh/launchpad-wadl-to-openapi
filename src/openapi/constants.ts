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
 * Templated example URLs for entry resource types, keyed by resource-type id.
 *
 * Entry URLs are assigned at runtime, so these are known-good real instances
 * (verified against api.launchpad.net) that make templated entry endpoints
 * runnable out of the box. Each value is a slash-separated path where a segment
 * is either a fixed literal (traversal markers like `+archive`, collection
 * prefixes like `bugs`) or a named, seeded variable `{name=default}`. The name
 * becomes the OpenAPI path-parameter name and the default its real value, so
 * `/{distribution}/+archive/{archive}/+sourcepub/{id}` resolves as sent yet each
 * variable stays editable (see `buildResourcePath`). Resource types absent from
 * this map are emitted as editable placeholder paths with no seeded default,
 * since they have no stable standalone URL.
 */
export const EXAMPLE_BY_RESOURCE: Record<string, string> = {
  distribution: "{distribution=ubuntu}",
  project: "{project=launchpad}",
  project_group: "{project_group=launchpad-project}",
  project_series: "{project=launchpad}/{series=trunk}",
  team: "{team=~launchpad}",
  distro_series: "{distribution=ubuntu}/{series=noble}",
  distro_arch_series: "{distribution=ubuntu}/{series=noble}/{arch=amd64}",
  archive: "{distribution=ubuntu}/+archive/{archive=primary}",
  distribution_source_package: "{distribution=ubuntu}/+source/{source=bash}",
  source_package: "{distribution=ubuntu}/{series=noble}/+source/{source=bash}",
  packageset: "package-sets/{distribution=ubuntu}/{series=noble}/{packageset=core}",
  processor: "+processors/{processor=amd64}",
  bug: "bugs/{id=1}",
  cve: "bugs/cve/{cve=2014-0160}",
  git_repository: "{owner=~launchpad}/{project=launchpad}/+git/{repository=launchpad}",
  git_ref:
    "{owner=~launchpad}/{project=launchpad}/+git/{repository=launchpad}/+ref/{ref=master}",
  source_package_publishing_history:
    "{distribution=ubuntu}/+archive/{archive=primary}/+sourcepub/{id=18325396}",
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
