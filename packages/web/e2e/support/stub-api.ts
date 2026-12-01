import { createServer } from "node:http";
import {
  ArtistResponse,
  CityResponse,
  ConcertResponse,
  GenreResponse,
  VenueResponse,
} from "@fanout/shared";
import {
  SAMPLE_ARTIST_SPECS,
  SAMPLE_CITIES,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
} from "@fanout/shared/sample-catalog";
import { concertResponse } from "./fixture.ts";

/*
 * Stands in for the api during browser tests: serves the fixture's Concerts and the
 * whole sample catalog. Run by Playwright's `webServer` with `PORT` set.
 */

const port = Number(process.env.PORT);
if (!Number.isInteger(port)) throw new Error("PORT is not set");

const byName = <T extends { id: string; name: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id);

// Parsed at startup so a fixture that drifts from the api contract fails loudly here,
// instead of the page quietly rendering nothing.
const bodies = new Map(
  Object.entries({
    "/concerts": ConcertResponse.parse(concertResponse(new Date())),
    "/artists": ArtistResponse.parse({
      artists: SAMPLE_ARTIST_SPECS.map((spec) => spec.artist).sort(byName),
    }),
    "/genres": GenreResponse.parse({ genres: Object.values(SAMPLE_GENRES).sort(byName) }),
    "/venues": VenueResponse.parse({ venues: [...SAMPLE_VENUES].sort(byName) }),
    "/cities": CityResponse.parse({ cities: Object.values(SAMPLE_CITIES).sort(byName) }),
  }).map(([path, body]) => [path, JSON.stringify(body)]),
);

createServer((request, response) => {
  const body = request.method === "GET" && request.url ? bodies.get(request.url) : undefined;
  if (body === undefined) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "Content-Type": "application/json" }).end(body);
}).listen(port, () => {
  console.log(`Stub api listening on http://localhost:${String(port)}`);
});
