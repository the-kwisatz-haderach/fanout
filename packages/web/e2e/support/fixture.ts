import {
  addDays,
  type Artist,
  type ConcertResponse,
  dayOf,
  daysAfter,
  instantAt,
  type Venue,
} from "@fanout/shared";
import { SAMPLE_ARTIST_SPECS, SAMPLE_VENUES } from "@fanout/shared/sample-data";

/*
 * The Concerts the stub api serves. Built from sample catalog Artists and Venues so the
 * top search finds Artists that have Concerts.
 */

function artistNamed(name: string): Artist {
  const spec = SAMPLE_ARTIST_SPECS.find((candidate) => candidate.artist.name === name);
  if (!spec) throw new Error(`No sample Artist named ${name}`);
  return spec.artist;
}

function venueNamed(name: string): Venue {
  const venue = SAMPLE_VENUES.find((candidate) => candidate.name === name);
  if (!venue) throw new Error(`No sample Venue named ${name}`);
  return venue;
}

/** The Artists with Concerts, most Concerts first (the order popular Artists are shown in). */
export const FIXTURE_ARTISTS = {
  mothParade: artistNamed("Moth Parade"),
  saltglass: artistNamed("Saltglass"),
  inesVarga: artistNamed("Ines Varga"),
};

const northgateHall = venueNamed("Northgate Hall");
const kollektiv = venueNamed("Kollektiv");
const spreePumpwerk = venueNamed("Spree Pumpwerk");

/** A City the fixture's Concerts are in. */
export const FIXTURE_CITIES = {
  stockholm: northgateHall.city,
};

/**
 * Each Concert's Artist, Venue and Day, counted in days from today at the Venue when the
 * stub starts. Every Concert starts at 20:00 local time, as most seeded Concerts do.
 */
const CONCERTS = [
  { artist: FIXTURE_ARTISTS.mothParade, venue: northgateHall, daysAhead: 2 },
  { artist: FIXTURE_ARTISTS.mothParade, venue: kollektiv, daysAhead: 9 },
  { artist: FIXTURE_ARTISTS.mothParade, venue: spreePumpwerk, daysAhead: 30 },
  { artist: FIXTURE_ARTISTS.saltglass, venue: kollektiv, daysAhead: 5 },
  { artist: FIXTURE_ARTISTS.saltglass, venue: northgateHall, daysAhead: 14 },
  { artist: FIXTURE_ARTISTS.inesVarga, venue: spreePumpwerk, daysAhead: 20 },
] as const;

/** How many Concerts the Artist has, or has in the named City. */
export function concertCountOf(artist: Artist, cityName?: string): number {
  return CONCERTS.filter(
    (concert) =>
      concert.artist === artist && (cityName === undefined || concert.venue.city.name === cityName),
  ).length;
}

export const FIXTURE_DAY_COUNT = new Set(CONCERTS.map((concert) => concert.daysAhead)).size;

/**
 * The api's response, with Days relative to `now`: the browse page counts its date
 * range from the Next server's clock, which a browser-side clock can't move.
 */
export function concertResponse(now: Date): ConcertResponse {
  const nowIso = now.toISOString();
  return {
    concerts: CONCERTS.map(({ artist, venue, daysAhead }, index) => ({
      id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
      artist,
      venue,
      addedAt: addDays(nowIso, -7),
      startsAt: instantAt(
        daysAfter(dayOf(nowIso, venue.city.timezone), daysAhead),
        20,
        0,
        venue.city.timezone,
      ).toISOString(),
    })),
  };
}
