import { Genre } from "@fanout/shared";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";

const API_URL = "http://api.test";
const SHOEGAZE: Genre = { id: "00000000-0000-4000-8000-000000000001", name: "Shoegaze" };
const EMPTY: Genre = { id: "00000000-0000-4000-8000-000000000000", name: "" };

// fetchFromApi reads API_URL when it loads, so each test loads it afresh.
async function loadFetchFromApi() {
  vi.resetModules();
  return (await import("./fetchFromApi")).fetchFromApi;
}

function answerWith(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

let consoleError: MockInstance<typeof console.error>;

beforeEach(() => {
  vi.stubEnv("API_URL", API_URL);
  consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetchFromApi", () => {
  it("GETs the path from the api", async () => {
    const fetchMock = answerWith(Response.json(SHOEGAZE));
    const fetchFromApi = await loadFetchFromApi();

    await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/genres`);
  });

  it("adds the query string when there is one", async () => {
    const fetchMock = answerWith(Response.json(SHOEGAZE));
    const fetchFromApi = await loadFetchFromApi();

    await fetchFromApi({ path: "/genres", query: "name=Shoegaze", schema: Genre, empty: EMPTY });

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/genres?name=Shoegaze`);
  });

  it("leaves off the question mark when the query string is empty", async () => {
    const fetchMock = answerWith(Response.json(SHOEGAZE));
    const fetchFromApi = await loadFetchFromApi();

    await fetchFromApi({ path: "/genres", query: "", schema: Genre, empty: EMPTY });

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/genres`);
  });

  it("returns the response parsed by the schema", async () => {
    answerWith(Response.json({ ...SHOEGAZE, extra: true }));
    const fetchFromApi = await loadFetchFromApi();

    const result = await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(result).toEqual(SHOEGAZE);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("returns empty, and logs, when the api answers with an error status", async () => {
    answerWith(new Response(null, { status: 503 }));
    const fetchFromApi = await loadFetchFromApi();

    const result = await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(result).toBe(EMPTY);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      "failed to fetch /genres",
      new Error("GET /genres answered 503"),
    );
  });

  it("returns empty, and logs, when the response doesn't match the schema", async () => {
    answerWith(Response.json({ ...SHOEGAZE, name: 42 }));
    const fetchFromApi = await loadFetchFromApi();

    const result = await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(result).toBe(EMPTY);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      "unexpected response from GET /genres",
      expect.any(Error),
    );
  });

  it("returns empty, and logs, when the api can't be reached", async () => {
    const unreachable = new TypeError("fetch failed");
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(unreachable));
    const fetchFromApi = await loadFetchFromApi();

    const result = await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(result).toBe(EMPTY);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith("failed to fetch /genres", unreachable);
  });

  it("returns empty, and logs, without fetching when API_URL is not set", async () => {
    vi.stubEnv("API_URL", undefined);
    const fetchMock = answerWith(Response.json(SHOEGAZE));
    const fetchFromApi = await loadFetchFromApi();

    const result = await fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY });

    expect(result).toBe(EMPTY);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(
      "failed to fetch /genres",
      new Error("API_URL is not set"),
    );
  });

  it("lets Next's own control-flow errors through", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockImplementation(() => redirect("/elsewhere")),
    );
    const fetchFromApi = await loadFetchFromApi();

    await expect(
      fetchFromApi({ path: "/genres", schema: Genre, empty: EMPTY }),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(consoleError).not.toHaveBeenCalled();
  });
});
