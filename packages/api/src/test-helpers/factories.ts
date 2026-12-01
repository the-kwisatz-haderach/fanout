import type { Database } from '../db/index.ts'
import { defined } from '../defined.ts'
import {
  artistGenresTable,
  artistsTable,
  citiesTable,
  concertsTable,
  genresTable,
  venuesTable,
} from '../db/schema.ts'

type GenreRow = typeof genresTable.$inferSelect
type CityRow = typeof citiesTable.$inferSelect
type VenueRow = typeof venuesTable.$inferSelect
type ArtistRow = typeof artistsTable.$inferSelect
type ConcertRow = typeof concertsTable.$inferSelect

export type GenreOverrides = Partial<typeof genresTable.$inferInsert>
export type CityOverrides = Partial<typeof citiesTable.$inferInsert>

export type VenueOverrides = Partial<
  Omit<typeof venuesTable.$inferInsert, 'cityId'>
> & { city?: CityOverrides }

export type ArtistOverrides = Partial<typeof artistsTable.$inferInsert> & {
  genres?: GenreOverrides[]
}

export type ConcertOverrides = Partial<
  Omit<typeof concertsTable.$inferInsert, 'artistId' | 'venueId'>
> & { artist?: ArtistOverrides; venue?: VenueOverrides }

export type InsertedVenue = VenueRow & { city: CityRow }
export type InsertedArtist = ArtistRow & { genres: GenreRow[] }
export type InsertedConcert = ConcertRow & {
  artist: InsertedArtist
  venue: InsertedVenue
}

export async function insertCity(
  db: Database,
  overrides: CityOverrides = {},
): Promise<CityRow> {
  const [city] = await db
    .insert(citiesTable)
    .values({ name: 'Stockholm', timezone: 'Europe/Stockholm', ...overrides })
    .returning()
  return defined(city, 'inserted City')
}

export async function insertVenue(
  db: Database,
  { city: cityOverrides, ...overrides }: VenueOverrides = {},
): Promise<InsertedVenue> {
  const city = await insertCity(db, cityOverrides)
  const [venue] = await db
    .insert(venuesTable)
    .values({ name: 'Debaser', ...overrides, cityId: city.id })
    .returning()
  return { ...defined(venue, 'inserted Venue'), city }
}

export async function insertGenre(
  db: Database,
  overrides: GenreOverrides = {},
): Promise<GenreRow> {
  const [genre] = await db
    .insert(genresTable)
    .values({ name: 'Indie rock', ...overrides })
    .returning()
  return defined(genre, 'inserted Genre')
}

export async function insertArtist(
  db: Database,
  { genres: genreOverrides = [{}], ...overrides }: ArtistOverrides = {},
): Promise<InsertedArtist> {
  const [artistRow] = await db
    .insert(artistsTable)
    .values({ name: 'The Knife', ...overrides })
    .returning()
  const artist = defined(artistRow, 'inserted Artist')
  const genres = await Promise.all(
    genreOverrides.map((genre) => insertGenre(db, genre)),
  )
  if (genres.length > 0) {
    await db
      .insert(artistGenresTable)
      .values(genres.map((genre) => ({ artistId: artist.id, genreId: genre.id })))
  }
  return { ...artist, genres }
}

/** Every call inserts a new Artist, Genre, Venue and City; none are reused. */
export async function insertConcert(
  db: Database,
  {
    artist: artistOverrides,
    venue: venueOverrides,
    ...overrides
  }: ConcertOverrides = {},
): Promise<InsertedConcert> {
  const artist = await insertArtist(db, artistOverrides)
  const venue = await insertVenue(db, venueOverrides)
  const [concert] = await db
    .insert(concertsTable)
    .values({
      startsAt: new Date('2030-06-01T19:00:00.000Z'),
      ...overrides,
      artistId: artist.id,
      venueId: venue.id,
    })
    .returning()
  return { ...defined(concert, 'inserted Concert'), artist, venue }
}
