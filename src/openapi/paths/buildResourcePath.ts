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
 * `template` is a real instance URL written as slash-separated segments, where
 * each segment is either a fixed literal or a named variable `{name=default}`:
 *
 *   `{distribution=ubuntu}/+archive/{archive=primary}/+sourcepub/{id=18325396}`
 *
 * Literal segments (fixed traversal markers like `+archive`, and fixed
 * collection prefixes like `bugs` or `package-sets`) stay verbatim in the path
 * template — they are not editable, so making them variables would let a caller
 * break routing. Each `{name=default}` segment becomes an editable path
 * variable named `name`, seeded with the real `default` via `schema.default`.
 * Scalar's request client pre-fills and substitutes each variable from that
 * default, so the request resolves as sent yet remains editable. Splitting per
 * segment keeps the slashes literal in the path template — a single
 * multi-segment variable would be percent-encoded (`%2F`) and fail to route.
 *
 * When no `template` is given, Launchpad assigns this entry's URL at runtime and
 * there is no stable standalone value to seed. A single editable placeholder
 * variable (`/{resourceTypeId}`) is emitted with no fabricated default, so the
 * operation, its parameters, and its schema are still documented while the path
 * honestly signals that the caller must supply a real instance segment.
 */
export default function buildResourcePath(
  resourceTypeId: string,
  template?: string,
): ResourcePath {
  if (template === undefined) {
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
  const pathParams: OpenApiSchema[] = [];
  const parts = template.split("/").map((segment) => {
    const match = /^\{([^=}]+)=(.*)\}$/.exec(segment);
    if (match === null) {
      return segment;
    }
    const [, name, value] = match;
    pathParams.push({
      name,
      in: "path",
      required: true,
      description: `\`${name}\` segment of the ${resourceTypeId} resource URL (editable; the default is a real instance).`,
      schema: { type: "string", default: value },
    });
    return `{${name}}`;
  });
  return { base: `/${parts.join("/")}`, pathParams };
}
