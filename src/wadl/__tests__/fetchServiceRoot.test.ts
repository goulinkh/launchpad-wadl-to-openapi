import { describe, it, expect, vi, afterEach } from "vitest";
import { Result } from "better-result";
import fetchServiceRoot from "../fetchServiceRoot.ts";

const URL = "https://api.launchpad.test/1.0/";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchServiceRoot", () => {
  it("returns Ok with only the string-valued entries", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        people_collection_link: "https://x/people",
        total: 5,
        self_link: "https://x/",
      }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchServiceRoot(URL);
    expect(Result.isOk(res)).toBe(true);
    if (!Result.isOk(res)) throw new Error("expected an Ok result");
    expect(res.value).toEqual({
      people_collection_link: "https://x/people",
      self_link: "https://x/",
    });
  });

  it("requests JSON via the Accept header", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ self_link: "https://x/" }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    await fetchServiceRoot(URL);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // mock call args are untyped; assert the shape fetchServiceRoot passes to fetch
    const [calledUrl, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { headers: Record<string, string> },
    ];
    expect(calledUrl).toBe(URL);
    expect(init.headers.Accept).toBe("application/json");
  });

  it("returns a WadlFetchError with status on a non-2xx response", async () => {
    const fetchMock = vi.fn(async () => ({ ok: false, status: 500 }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchServiceRoot(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.status).toBe(500);
  });

  it("returns a WadlFetchError carrying the cause on a network throw", async () => {
    const boom = new Error("network down");
    const fetchMock = vi.fn(async () => {
      throw boom;
    });
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchServiceRoot(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.cause).toBe(boom);
    expect(res.error.status).toBeUndefined();
  });

  it("returns a WadlFetchError when json parsing throws", async () => {
    const boom = new Error("bad json");
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => {
        throw boom;
      },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const res = await fetchServiceRoot(URL);
    expect(Result.isError(res)).toBe(true);
    if (!Result.isError(res)) throw new Error("expected a WadlFetchError result");
    expect(res.error._tag).toBe("WadlFetchError");
    expect(res.error.cause).toBe(boom);
  });
});
