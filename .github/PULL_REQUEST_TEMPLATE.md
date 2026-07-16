<!--
PR title must follow Conventional Commits, e.g.:
  feat(openapi): add support for x-lp-resource-type links
It becomes the squashed commit message on master.
-->

## Summary

<!-- What does this change do, and why? -->

## Changes

<!-- Bullet the notable changes. -->

-

## QA / Testing

<!-- How was this verified? Commands run, specs regenerated, site previewed. -->

- [ ] `npm run typecheck` passes
- [ ] `npm run test:coverage` passes (>= 95%)
- [ ] Spec generation / site build smoke-tested where relevant

## Checklist

- [ ] Follows the code standards in `docs/code-standards/`
- [ ] Fallible operations return `better-result` `Result`; errors are `TaggedError`s
- [ ] New/changed behaviour is covered by tests
- [ ] Docstrings are self-contained (TSDoc)
