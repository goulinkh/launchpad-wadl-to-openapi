import { describe, it, expect, vi, afterEach } from "vitest";
import { Result } from "better-result";
import fetchWadl from "../fetchWadl.ts";
import { sampleWadl } from "../../../testing/fixtures.ts";

const URL = "https://api.launchpad.test/1.0/";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchWadl", () => {
  it("returns Ok with the body on a successful response", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, text: async () => sampleWadl }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWadl(URL);
    expect(Result.isOk(res)).toBe(true);
    expect(res.unwrap()).toBe(sampleWadl);
  });

  it("sends the WADL Accept header and follows redirects", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, text: async () => sampleWadl }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchWadl(URL);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // mock call args are untyped; assert the shape fetchWadl passes to fetch
    const [calledUrl, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { headers: Record<string, string>; redirect: string },
    ];
    expect(calledUrl).toBe(URL);
    expect(init.headers.Accept).toBe("application/vd.sun.wadl+xml");
    expect(init.redirect).toBe("follow");
  });

  it("returns a WadlFetchError with status on a non-2xx response", async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, status: 404 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWadl(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.status).toBe(404);
  });

  it("returns a WadlFetchError carrying the cause on a network throw", async () => {
    const boom = new Error("network down");
    const fetchMock = vi.fn(async () => {
      throw boom;
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWadl(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.cause).toBe(boom);
    expect(res.error.status).toBeUndefined();
  });

  it("returns a WadlFetchError when the body read throws", async () => {
    const boom = new Error("x");
    const fetchMock = vi.fn(async () => ({
      ok: true,
      text: async () => {
        throw boom;
      },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchWadl(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.cause).toBe(boom);
  });
});
