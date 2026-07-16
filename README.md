# launchpad-wadl-to-openapi

A standalone TypeScript CLI that fetches the [Launchpad](https://launchpad.net)
web-service **WADL** description from a running Launchpad instance and converts
it into an **OpenAPI 3.0** specification (YAML or JSON).

It has no dependency on a Launchpad source checkout — point it at a production
(or staging) instance and it downloads the live API description over HTTPS.

## Requirements

- Node.js >= 20 (uses the built-in `fetch`), or [Bun](https://bun.sh).
- Dependencies: `fast-xml-parser`, `yaml` (installed via `npm install`).

## Install

```sh
npm install
```

## Usage

Run directly with a TypeScript-aware runtime (Node >= 22 or Bun run TS natively;
otherwise use `npx tsx src/wadl-to-openapi.ts`):

```sh
# Production "devel" API -> OpenAPI YAML
node src/wadl-to-openapi.ts --instance launchpad.net --version devel \
    -o launchpad-devel.openapi.yaml

# Stable "1.0" API -> JSON
node src/wadl-to-openapi.ts --version 1.0 --format json \
    -o launchpad-1.0.openapi.json

# Convert a WADL file you already downloaded
node src/wadl-to-openapi.ts --input development.wadl -o out.yaml

# Bun works too
bun run src/wadl-to-openapi.ts --version beta -o launchpad-beta.openapi.yaml
```

### Options

| Option              | Default        | Description                                                                 |
| ------------------- | -------------- | --------------------------------------------------------------------------- |
| `--instance <host>` | `launchpad.net`| Launchpad instance. The API host `api.<host>` is derived automatically.     |
| `--version <ver>`   | `devel`        | API version: `1.0`, `beta`, or `devel`.                                     |
| `--api-url <url>`   | —              | Full API root URL, overrides `--instance`/`--version`.                      |
| `--input <file>`    | —              | Read WADL from a local file instead of fetching.                            |
| `--output <file>`, `-o` | stdout     | Write the spec to a file.                                                    |
| `--format <fmt>`    | `yaml`         | Output format: `yaml` or `json`.                                            |
| `--help`, `-h`      | —              | Show help.                                                                   |

The WADL is fetched from `https://api.<instance>/<version>/` with the
`Accept: application/vd.sun.wadl+xml` header, exactly as Launchpad clients
request it.

## How the conversion maps WADL to OpenAPI

Launchpad is a **hypermedia** service: resource URLs are discovered at runtime
from the service root and from links in other resources, rather than being
fixed URI templates. This tool therefore models the API as follows:

- **Representations → schemas.** Every JSON representation (`*-full`, `*-diff`,
  `*-page`, `service-root-json`, ...) becomes a reusable schema under
  `components/schemas`. Links become `string`/`format: uri` properties
  (annotated with `x-lp-resource-type`); WADL `<option>` sets become `enum`s;
  `required` params are preserved.
- **Top-level collections** reachable from the service root keep their concrete
  path (e.g. `/branches`).
- **Other resource types** are modelled with a single templated path parameter
  (e.g. `/{branch}`) standing for the runtime URL path of a resource of that
  type.
- **Named operations** (invoked by adding a `ws.op` query argument to a
  resource URL) are emitted as distinct sub-paths for uniqueness
  (e.g. `/branches/getByUniqueName`), keeping `ws.op` as a required, fixed-value
  query parameter so the real invocation stays unambiguous. GET named ops use
  query parameters; POST named ops use an
  `application/x-www-form-urlencoded` request body, mirroring lazr.restful.

`servers[0].url` is taken from the WADL's `resources/@base`, so a spec fetched
from production points at `https://api.launchpad.net/<version>`.

## Validation

The generated documents validate against the official OpenAPI 3.0 meta-schema
(`https://spec.openapis.org/oas/3.0/schema`). You can also open them in
[editor.swagger.io](https://editor.swagger.io) or lint them with
`redocly lint` / `openapi-spec-validator`.

## License

AGPL-3.0-or-later (same as Launchpad).
