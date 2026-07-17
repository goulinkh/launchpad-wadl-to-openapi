// Copyright 2026 Canonical Ltd.  This software is licensed under the
// GNU Affero General Public License version 3 (see the file LICENSE).

import { describe, expect, it } from "vitest";
import type { OpenApiSchema } from "../../types.ts";
import buildResourcePath from "../buildResourcePath.ts";

function defaults(params: OpenApiSchema[]): unknown[] {
  return params.map(
    (p) => (p.schema as Record<string, unknown> | undefined)?.default,
  );
}

describe("buildResourcePath", () => {
  it("names a single-variable template after the variable", () => {
    const { base, pathParams } = buildResourcePath(
      "distribution",
      "{distribution=ubuntu}",
    );
    expect(base).toBe("/{distribution}");
    expect(pathParams).toHaveLength(1);
    const [first] = pathParams as [OpenApiSchema];
    expect(first.name).toBe("distribution");
    expect(first.in).toBe("path");
    expect(first.required).toBe(true);
    expect((first.schema as Record<string, unknown>).default).toBe("ubuntu");
  });

  it("keeps literal markers fixed and seeds named variables", () => {
    const { base, pathParams } = buildResourcePath(
      "git_repository",
      "{owner=~launchpad}/{project=launchpad}/+git/{repository=launchpad}",
    );
    expect(base).toBe("/{owner}/{project}/+git/{repository}");
    expect(pathParams.map((p) => p.name)).toEqual([
      "owner",
      "project",
      "repository",
    ]);
    // The `+git` marker and the slashes between segments stay literal.
    expect(defaults(pathParams)).toEqual(["~launchpad", "launchpad", "launchpad"]);
  });

  it("keeps a fixed collection prefix literal, not an editable variable", () => {
    const { base, pathParams } = buildResourcePath("cve", "bugs/cve/{cve=2014-0160}");
    expect(base).toBe("/bugs/cve/{cve}");
    expect(pathParams.map((p) => p.name)).toEqual(["cve"]);
    expect(defaults(pathParams)).toEqual(["2014-0160"]);
  });

  it("emits only a literal segment when there is no variable", () => {
    const { base, pathParams } = buildResourcePath("processor", "+processors");
    expect(base).toBe("/+processors");
    expect(pathParams).toEqual([]);
  });

  it("emits an editable placeholder with no default when no example is given", () => {
    const { base, pathParams } = buildResourcePath(
      "source_package_publishing_history",
    );
    expect(base).toBe("/{source_package_publishing_history}");
    expect(pathParams).toHaveLength(1);
    const [first] = pathParams as [OpenApiSchema];
    expect(first.name).toBe("source_package_publishing_history");
    expect(first.in).toBe("path");
    expect(first.required).toBe(true);
    expect(first.schema).not.toHaveProperty("default");
  });
});
