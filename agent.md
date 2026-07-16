# Agent Guide

Routing for AI agents working in this repository. Before making changes, read
the relevant standards and tool references below.

## Code standards

Applicable to all code in this repo. Read the ones that match your task.

- [Code](docs/code-standards/code.md) — general code development standards.
- [Git](docs/code-standards/git.md) — commit, branch, and history conventions.
- [Packaging](docs/code-standards/packaging.md) — packaging and distribution
  standards.
- [Testing](docs/code-standards/testing.md) — testing standards and practices.
- [TSDoc](docs/code-standards/tsdoc.md) — TSDoc documentation-comment standards.

## Tools

Reference docs for external libraries and tools used here.

- [Scalar](docs/tools/scalar.md) — Scalar API reference / OpenAPI tooling.
- [better-result](docs/tools/better-result.md) — `better-result` Result type
  library.

## Architecture

Application package organised around execution domains, each with a barrel
(`index.ts`) and cross-domain imports via Node subpath imports (`#wadl`,
`#openapi`, `#render`, `#site`, `#cli`). Fallible operations return a
`better-result` `Result`; each domain owns its `TaggedError` types in
`errors.ts`. Large domains split into capability clusters (see
`src/openapi/`). Tests live in `__tests__/` beside source; fixtures in
`testing/`. The CLI runs the TypeScript sources directly on Node >= 22.6.

## How to use

- Match your task to the standards above and follow them.
- When touching an area covered by a tool doc, consult that doc first.
- Keep changes consistent with the conventions these documents describe.
- Fallible code returns `Result` and domain `TaggedError`s — never throw across
  domain boundaries.
