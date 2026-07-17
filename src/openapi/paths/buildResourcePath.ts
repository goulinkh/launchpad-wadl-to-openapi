// Copyright 2026 Canonical Ltd.  This software is licensed under the
// GNU Affero General Public License version 3 (see the file LICENSE).

import type { OpenApiSchema } from "../types.ts";

/** A templated resource path and the path parameters it declares. */
export interface ResourcePath {
  base: string;
  pathParams: OpenApiSchema[];
}

/**
 * Build a templated path and its parameters for a resource type.
 *
 * When an `example` real instance URL is known (e.g.
 * `~launchpad/launchpad/+git/launchpad`) it is split into segments. Fixed
 * traversal markers — segments starting with `+` (e.g. `+git`, `+archive`) —
 * stay literal; every other segment becomes an editable path variable seeded
 * with the real value via `schema.default`. Scalar's request client pre-fills
 * and substitutes each variable from that default, so the request resolves as
 * sent yet remains editable. Splitting per segment keeps the slashes between
 * segments literal in the path template — a single multi-segment variable would
 * be percent-encoded (`%2F`) and fail to route.
 *
 * When no `example` is known, Launchpad assigns this entry's URL at runtime and
 * there is no stable standalone value to seed. A single editable placeholder
 * variable (`/{resourceTypeId}`) is emitted with no fabricated default, so the
 * operation, its parameters, and its schema are still documented while the path
 * honestly signals that the caller must supply a real instance segment.
 *
 * A single variable is named after the resource type (e.g. `{distribution}`);
 * multiple variables are suffixed by position (e.g. `{cve_1}`, `{cve_2}`).
 */
export default function buildResourcePath(
  resourceTypeId: string,
  example?: string,
): ResourcePath {
  if (example === undefined) {
    return {
      base: `/{${resourceTypeId}}`,
      pathParams: [
        {
          name: resourceTypeId,
          in: "path",
          required: true,
          description: `URL segment of the ${resourceTypeId} resource (Launchpad assigns this at runtime; replace with a real instance segment).`,
          schema: { type: "string" },
        },
      ],
    };
  }
  const segments = example.split("/");
  const variableCount = segments.filter(
    (segment) => !segment.startsWith("+"),
  ).length;
  const pathParams: OpenApiSchema[] = [];
  let position = 0;
  const parts = segments.map((segment) => {
    if (segment.startsWith("+")) {
      return segment;
    }
    position += 1;
    const name =
      variableCount === 1 ? resourceTypeId : `${resourceTypeId}_${position}`;
    pathParams.push({
      name,
      in: "path",
      required: true,
      description: `Path segment of the ${resourceTypeId} resource URL (editable; the default is a real instance).`,
      schema: { type: "string", default: segment },
    });
    return `{${name}}`;
  });
  return { base: `/${parts.join("/")}`, pathParams };
}
