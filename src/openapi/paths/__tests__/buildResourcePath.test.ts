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
  it("names a single-segment example after the resource type", () => {
    const { base, pathParams } = buildResourcePath("distribution", "ubuntu");
    expect(base).toBe("/{distribution}");
    expect(pathParams).toHaveLength(1);
    const [first] = pathParams as [OpenApiSchema];
    expect(first.name).toBe("distribution");
    expect(first.in).toBe("path");
    expect(first.required).toBe(true);
  });

  it("keeps `+`-prefixed markers literal and variabilizes the rest", () => {
    const { base, pathParams } = buildResourcePath(
      "git_repository",
      "~launchpad/launchpad/+git/launchpad",
    );
    expect(base).toBe(
      "/{git_repository_1}/{git_repository_2}/+git/{git_repository_3}",
    );
    expect(pathParams.map((p) => p.name)).toEqual([
      "git_repository_1",
      "git_repository_2",
      "git_repository_3",
    ]);
    // The slashes between segments stay literal; only the segments are variable.
    expect(defaults(pathParams)).toEqual(["~launchpad", "launchpad", "launchpad"]);
  });

  it("suffixes by position when several segments are variable", () => {
    const { base, pathParams } = buildResourcePath("cve", "bugs/cve/2014-0160");
    expect(base).toBe("/{cve_1}/{cve_2}/{cve_3}");
    expect(defaults(pathParams)).toEqual(["bugs", "cve", "2014-0160"]);
  });

  it("emits only a literal segment when it is a bare marker", () => {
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
