import { createServer } from "node:http";
import {
  ArtistResponse,
  CityResponse,
  ConcertFilters,
  ConcertResponse,
  GenreResponse,
  matchesConcertFilters,
  VenueResponse,
} from "@fanout/shared";
import {
  SAMPLE_ARTIST_SPECS,
  SAMPLE_CITIES,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
} from "@fanout/shared/sample-data";
import { concertResponse } from "./fixture.ts";

/*
 * Stands in for the api during browser tests: serves the fixture's Concerts, filtered like
 * the api filters them, and the whole sample catalog. Run by Playwright's `webServer` with
 * `PORT` set.
 */

const port = Number(process.env.PORT);
if (!Number.isInteger(port)) throw new Error("PORT is not set");

const byName = <T extends { id: string; name: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id);

// Parsed at startup so a fixture that drifts from the api contract fails loudly here,
// instead of the page quietly rendering nothing.
const concerts = ConcertResponse.parse(concertResponse(new Date())).concerts;
const catalogBodies = new Map(
  Object.entries({
    "/artists": ArtistResponse.parse({
      artists: SAMPLE_ARTIST_SPECS.map((spec) => spec.artist).sort(byName),
    }),
    "/genres": GenreResponse.parse({ genres: Object.values(SAMPLE_GENRES).sort(byName) }),
    "/venues": VenueResponse.parse({ venues: [...SAMPLE_VENUES].sort(byName) }),
    "/cities": CityResponse.parse({ cities: Object.values(SAMPLE_CITIES).sort(byName) }),
  }).map(([path, body]) => [path, JSON.stringify(body)]),
);

/** A query string as the api's server reads it: a repeated key becomes an array. */
function queryOf(searchParams: URLSearchParams): Record<string, string | string[]> {
  const query: Record<string, string | string[]> = {};
  for (const key of new Set(searchParams.keys())) {
    const values = searchParams.getAll(key);
    query[key] = values.length === 1 ? (values[0] ?? "") : values;
  }
  return query;
}

/** The body for a GET, or the status to answer with when there is none. */
function answer(url: URL): string | 400 | 404 {
  if (url.pathname !== "/concerts") return catalogBodies.get(url.pathname) ?? 404;
  const filters = ConcertFilters.safeParse(queryOf(url.searchParams));
  if (!filters.success) return 400;
  return JSON.stringify({
    concerts: concerts.filter((concert) => matchesConcertFilters(concert, filters.data)),
  });
}

createServer((request, response) => {
  const result =
    request.method === "GET" && request.url
      ? answer(new URL(request.url, "http://stub"))
      : 404;
  if (typeof result === "number") {
    response.writeHead(result).end();
    return;
  }
  response.writeHead(200, { "Content-Type": "application/json" }).end(result);
}).listen(port, () => {
  console.log(`Stub api listening on http://localhost:${String(port)}`);
});
