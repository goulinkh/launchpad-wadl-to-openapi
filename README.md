# launchpad-wadl-to-openapi

Fetch the [Launchpad](https://launchpad.net) web-service **WADL** description
from a running instance, convert it to an **OpenAPI 3.0** specification, and
publish an interactive **[Scalar](https://scalar.com)** API reference to GitHub
Pages.

- **Live reference (production, `launchpad.net`):**
  https://goulinkh.github.io/launchpad-wadl-to-openapi/
- **Live reference (qastaging, `qastaging.launchpad.net`):**
  https://goulinkh.github.io/launchpad-wadl-to-openapi/qastaging/
- No Launchpad checkout required — it reads the live API description over HTTPS.

## Requirements

- Node.js **>= 22.6** (the CLI runs TypeScript directly via native type
  stripping) or a newer LTS. CI and deploys use Node 24.
- Dependencies: [`better-result`](https://github.com/dmmulroy/better-result),
  `zod`, `fast-xml-parser`, `yaml`.

## Install

```sh
npm install
```

## Usage

The CLI has two commands. It runs the `.ts` sources directly — no build step.

### `convert` — one OpenAPI spec

```sh
# Production "devel" API to YAML on stdout
node src/index.ts --version devel

# Stable "1.0" API to a JSON file
node src/index.ts --version 1.0 --format json -o launchpad-1.0.openapi.json

# Convert a local WADL file
node src/index.ts --input development.wadl -o out.yaml
```

### `site` — Scalar reference site

```sh
# Build public/ with one spec per version + a Scalar index.html
node src/index.ts site --output public
npm run generate            # production, into public/
npm run generate:qastaging  # qastaging, into public/qastaging/
```

`--instance` selects the Launchpad instance and also names the generated page,
so sites for different instances stay distinguishable when published together.

### Options

| Option              | Default          | Description                                                    |
| ------------------- | ---------------- | ------------------------------------------------------------- |
| `--instance <host>` | `launchpad.net`  | Launchpad instance; the API host `api.<host>` is derived.     |
| `--version <ver>`   | `devel`          | API version for `convert`: `1.0`, `beta`, `devel`.            |
| `--versions <list>` | `1.0,beta,devel` | Comma-separated versions for `site`.                          |
| `--api-url <url>`   | —                | Full API root URL; overrides `--instance`/`--version`.        |
| `--input <file>`    | —                | Read WADL from a local file instead of fetching.             |
| `--output, -o`      | stdout / `public`| Output file (`convert`) or directory (`site`).               |
| `--format <fmt>`    | `yaml`           | `yaml` or `json`.                                            |
| `--help, -h`        | —                | Show help.                                                    |

## Architecture

An application package organised around execution domains, each with its own
barrel (`index.ts`) and cross-domain imports via Node subpath imports (`#wadl`,
`#openapi`, …). Fallible work returns a `better-result` `Result`; every domain
owns its `TaggedError` types in `errors.ts`.

```
src/
├── index.ts            # bin entry: runCli, exit non-zero on error
├── wadl/               # #wadl   locate, fetch, parse WADL  → WadlApplication
├── openapi/            # #openapi convert WADL → OpenApiDocument
│   ├── xml/            #         reading primitives (readAttr, toArray, …)
│   ├── param/ ref/     #         shared cross-cluster helpers
│   ├── schema/ paths/  #         schema and path builders
│   └── document/       #         convertWadl, buildInfo, buildTags
├── render/             # #render  serialize document → YAML/JSON
├── site/               # #site    Scalar index.html + spec files
└── cli/                # #cli     args → validate (zod) → run convert/site
    ├── args/ io/ run/  #         parse, file I/O, command runners
```

## How the WADL maps to OpenAPI

Launchpad is a **hypermedia** service: resource URLs are discovered at runtime
from the service root and from links in other resources, not from fixed URI
templates. The converter models this as:

- **Representations → schemas.** Every JSON representation (`*-full`, `*-diff`,
  `*-page`, `service-root-json`, …) becomes a `components/schemas` entry. Links
  become `string`/`format: uri` (annotated `x-lp-resource-type`); `<option>`
  sets become enums; `required` params are preserved.
- **Top-level collections & singletons** use their real runtime URLs from the
  service-root JSON (`/distros`, `/+git`, `/bugs/bugtrackers`, `/people/+me`);
  other resource types use a templated path parameter (`/{branch}`) whose
  example is a real instance.
- **Named operations** (`ws.op`) each become their own endpoint keyed by the
  selector (`/branches?ws.op=getByUniqueName`), so every operation carries its
  own parameters and response schema while producing a correct request URL.
  GET named ops take query params; POST named ops take an
  `application/x-www-form-urlencoded` body. Parameters carry placeholder
  examples, and the Scalar site sets a `proxyUrl` so browser "try it" requests
  reach the API despite its lack of CORS headers.

`servers[0].url` comes from the WADL `resources/@base`, so a spec generated from
production points at `https://api.launchpad.net/<version>`.

## Development

```sh
npm run typecheck        # tsc --noEmit
npm test                 # vitest run
npm run test:coverage    # vitest run --coverage (>= 95% thresholds)
```

Code follows the standards in [`docs/code-standards/`](docs/code-standards/);
see [`agent.md`](agent.md) for the routing map. Tests live in `__tests__/`
beside their source with shared fixtures in `testing/`.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`: it generates two
Scalar sites into one GitHub Pages artifact — `launchpad.net` at the site root
and `qastaging.launchpad.net` under `/qastaging/` — and publishes it.
`.github/workflows/ci.yml` runs typecheck and coverage on pushes and PRs.

## License

AGPL-3.0-or-later (same as Launchpad).
