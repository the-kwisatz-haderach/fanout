import type { Artist, City, Concert, Genre, Venue } from "@fanout/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Outside a Next render, cacheLife and cacheTag throw; here they only record their settings.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const API_URL = "http://api.test";

const genre: Genre = { id: "00000000-0000-4000-8000-000000000001", name: "Shoegaze" };
const city: City = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Stockholm",
  timezone: "Europe/Stockholm" as City["timezone"],
};
const venue: Venue = { id: "00000000-0000-4000-8000-000000000003", name: "Debaser", city };
const artist: Artist = {
  id: "00000000-0000-4000-8000-000000000004",
  name: "Moth Parade",
  genres: [genre],
};
const concert: Concert = {
  id: "00000000-0000-4000-8000-000000000005",
  artist,
  venue,
  addedAt: "2030-01-01T12:00:00.000Z",
  startsAt: "2030-06-01T19:00:00.000Z",
};

// fetchFromApi reads API_URL when it loads, so each test loads the fetchers afresh.
async function load() {
  vi.resetModules();
  const [api, cache] = await Promise.all([import("./index"), import("next/cache")]);
  return { api, cacheLife: vi.mocked(cache.cacheLife), cacheTag: vi.mocked(cache.cacheTag) };
}

function answerWith(body: unknown, status = 200) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubEnv("API_URL", API_URL);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type Api = Awaited<ReturnType<typeof load>>["api"];

describe.each([
  { name: "fetchArtists", path: "/artists", key: "artists", item: artist },
  { name: "fetchGenres", path: "/genres", key: "genres", item: genre },
  { name: "fetchVenues", path: "/venues", key: "venues", item: venue },
  { name: "fetchCities", path: "/cities", key: "cities", item: city },
] as const)("$name", ({ name, path, key, item }) => {
  const call = (api: Api) => api[name]();

  it(`GETs ${path} and returns the list`, async () => {
    const fetchMock = answerWith({ [key]: [item] });
    const { api } = await load();

    expect(await call(api)).toEqual([item]);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}${path}`);
  });

  it("returns an empty list when the api fails", async () => {
    answerWith({}, 500);
    const { api } = await load();

    expect(await call(api)).toEqual([]);
  });

  it(`caches for hours under the "${key}" tag`, async () => {
    answerWith({ [key]: [] });
    const { api, cacheLife, cacheTag } = await load();

    await call(api);

    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("hours");
    expect(cacheTag).toHaveBeenCalledExactlyOnceWith(key);
  });
});

describe("fetchConcerts", () => {
  it("GETs /concerts with no query string when there are no filters", async () => {
    const fetchMock = answerWith({ concerts: [concert] });
    const { api } = await load();

    expect(await api.fetchConcerts()).toEqual([concert]);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/concerts`);
  });

  it("sends a filter as a query parameter", async () => {
    const fetchMock = answerWith({ concerts: [] });
    const { api } = await load();

    await api.fetchConcerts({ cityId: city.id });

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/concerts?cityId=${city.id}`);
  });

  it("leaves a null filter out of the query string", async () => {
    const fetchMock = answerWith({ concerts: [] });
    const { api } = await load();

    await api.fetchConcerts({ cityId: null });

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${API_URL}/concerts`);
  });

  it("returns an empty list when the api fails", async () => {
    answerWith({}, 500);
    const { api } = await load();

    expect(await api.fetchConcerts()).toEqual([]);
  });

  it('caches for minutes under the "concerts" tag', async () => {
    answerWith({ concerts: [] });
    const { api, cacheLife, cacheTag } = await load();

    await api.fetchConcerts();

    expect(cacheLife).toHaveBeenCalledExactlyOnceWith("minutes");
    expect(cacheTag).toHaveBeenCalledExactlyOnceWith("concerts");
  });
});
