import { Timezone, type Artist, type City, type Concert, type Genre, type Venue } from '../index.ts'

export type GenreOverrides = Partial<Genre>
export type CityOverrides = Partial<City>

export type VenueOverrides = Partial<Omit<Venue, 'city'>> & {
  city?: CityOverrides
}

export type ArtistOverrides = Partial<Omit<Artist, 'genres'>> & {
  genres?: GenreOverrides[]
}

export type ConcertOverrides = Partial<Omit<Concert, 'artist' | 'venue'>> & {
  artist?: ArtistOverrides
  venue?: VenueOverrides
}

export function buildGenre(overrides: GenreOverrides = {}): Genre {
  return { id: crypto.randomUUID(), name: 'Indie rock', ...overrides }
}

export function buildCity(overrides: CityOverrides = {}): City {
  return {
    id: crypto.randomUUID(),
    name: 'Stockholm',
    timezone: Timezone.parse('Europe/Stockholm'),
    ...overrides,
  }
}

export function buildVenue({
  city,
  ...overrides
}: VenueOverrides = {}): Venue {
  return {
    id: crypto.randomUUID(),
    name: 'Debaser',
    ...overrides,
    city: buildCity(city),
  }
}

export function buildArtist({
  genres = [{}],
  ...overrides
}: ArtistOverrides = {}): Artist {
  return {
    id: crypto.randomUUID(),
    name: 'The Knife',
    ...overrides,
    genres: genres.map(buildGenre),
  }
}

/**
 * A valid Concert with a new Artist, Genre, Venue and City unless overridden. Pass a
 * built Artist or Venue to share it between Concerts: its ids are kept.
 */
export function buildConcert({
  artist,
  venue,
  ...overrides
}: ConcertOverrides = {}): Concert {
  return {
    id: crypto.randomUUID(),
    addedAt: '2030-01-01T12:00:00.000Z',
    startsAt: '2030-06-01T19:00:00.000Z',
    ...overrides,
    artist: buildArtist(artist),
    venue: buildVenue(venue),
  }
}
