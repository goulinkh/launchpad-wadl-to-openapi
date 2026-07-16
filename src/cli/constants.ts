export const DEFAULT_INSTANCE = "launchpad.net";

export const DEFAULT_VERSION = "devel";

export const DEFAULT_VERSIONS = "1.0,beta,devel";

export const DEFAULT_SITE_DIR = "public";

/** Command tokens accepted as the first positional argument. */
export const COMMANDS: Record<string, true> = {
  convert: true,
  site: true,
};

/** Map CLI flag names (without `--`) to the option key used by the schema. */
export const FLAG_TO_KEY: Record<string, string> = {
  instance: "instance",
  version: "version",
  versions: "versions",
  "api-url": "apiUrl",
  input: "input",
  output: "output",
  format: "format",
};

/** Short flag aliases mapped to their long flag name. */
export const FLAG_ALIASES: Record<string, string> = {
  "-o": "output",
};

export const USAGE = `launchpad-wadl-to-openapi - convert a Launchpad WADL to OpenAPI 3.0

Usage:
  launchpad-wadl-to-openapi [convert] [options]   Write a single OpenAPI spec
  launchpad-wadl-to-openapi site [options]        Build a Scalar reference site

Options:
  --instance <host>   Launchpad instance (default: launchpad.net).
  --version <ver>     API version for convert: 1.0 | beta | devel (default: devel).
  --versions <list>   Comma-separated versions for site (default: 1.0,beta,devel).
  --api-url <url>     Full API root URL, overrides --instance/--version.
  --input <file>      Read WADL from a local file instead of fetching.
  --output, -o <path> Output file (convert) or directory (site; default: public).
  --format <fmt>      Output format: yaml | json (default: yaml).
  --help, -h          Show this help.

Examples:
  launchpad-wadl-to-openapi --version devel -o launchpad-devel.openapi.yaml
  launchpad-wadl-to-openapi site --output public
`;
