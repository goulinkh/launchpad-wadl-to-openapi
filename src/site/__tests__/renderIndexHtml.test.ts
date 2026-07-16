import { describe, it, expect } from "vitest";
import renderIndexHtml from "../renderIndexHtml.ts";
import type { SiteSource } from "../types.ts";

const sources: SiteSource[] = [
  { title: "1.0", url: "a.yaml" },
  { title: "devel", url: "b.yaml" },
];

describe("renderIndexHtml", () => {
  it("loads the Scalar CDN script and mounts on #app", () => {
    const html = renderIndexHtml(sources, "Docs");
    expect(html).toContain(
      "https://cdn.jsdelivr.net/npm/@scalar/api-reference",
    );
    expect(html).toContain("Scalar.createApiReference('#app'");
  });

  it("embeds every source url", () => {
    const html = renderIndexHtml(sources, "Docs");
    expect(html).toContain("a.yaml");
    expect(html).toContain("b.yaml");
  });

  it("injects the Scalar proxy url into the config", () => {
    const html = renderIndexHtml(sources, "Docs");
    expect(html).toContain("proxyUrl");
    expect(html).toContain("https://proxy.scalar.com");
  });

  it("HTML-escapes the title", () => {
    const html = renderIndexHtml(sources, "Tom & <b>Jerry</b>");
    expect(html).toContain(
      "<title>Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;</title>",
    );
    expect(html).not.toContain("<title>Tom & <b>");
  });

  it("escapes a title that would inject a script tag", () => {
    const html = renderIndexHtml(sources, "<script>alert(1)</script>");
    expect(html).toContain(
      "<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>",
    );
  });

  it("escapes </ inside the embedded JSON so it cannot close the script", () => {
    const html = renderIndexHtml([{ title: "x", url: "</script>" }], "Docs");
    expect(html).toContain("<\\/script>");
    expect(html).not.toContain('"url": "</script>"');
  });
});
