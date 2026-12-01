/**
 * Fills the local database with the sample catalog and generated Concerts. Re-runnable:
 * it empties the tables first, after applying any pending migrations.
 */
import { dayOf, daysAfter } from '@fanout/shared'
import {
  SAMPLE_ARTIST_SPECS,
  SAMPLE_CITIES,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
} from '@fanout/shared/sample-catalog'
import { sql } from 'drizzle-orm'

import { defined } from '../defined.ts'
import { env } from '../env.ts'
import { createDatabase, migrateDatabase } from './index.ts'
import { assertLocalDatabase } from './local-only.ts'
import {
  artistGenresTable,
  artistsTable,
  citiesTable,
  concertsTable,
  genresTable,
  venuesTable,
} from './schema.ts'
import { atWallTime } from './wall-time.ts'

assertLocalDatabase('db:seed')

const db = createDatabase(env.DATABASE_URL)

/** Local start times: mostly evening Concerts, with the odd club night just after midnight. */
const START_TIMES: readonly [hour: number, minute: number][] = [
  [19, 0],
  [19, 30],
  [20, 0],
  [20, 0],
  [20, 30],
  [21, 0],
  [22, 0],
  [0, 30],
]

/** How far ahead tours run, in days from now. */
const TOUR_WINDOW_DAYS = 180
const DAY_MS = 24 * 60 * 60 * 1000

try {
  await migrateDatabase(db)
  await db.execute(
    sql`truncate ${concertsTable}, ${venuesTable}, ${citiesTable}, ${artistGenresTable}, ${artistsTable}, ${genresTable} restart identity cascade`,
  )

  const genres = Object.values(SAMPLE_GENRES)
  await db.insert(genresTable).values(genres)

  const artists = SAMPLE_ARTIST_SPECS.map((spec) => spec.artist)
  await db.insert(artistsTable).values(artists.map(({ id, name }) => ({ id, name })))
  const artistGenres = artists.flatMap((artist) =>
    artist.genres.map((genre) => ({ artistId: artist.id, genreId: genre.id })),
  )
  await db.insert(artistGenresTable).values(artistGenres)

  const cities = Object.values(SAMPLE_CITIES)
  await db.insert(citiesTable).values(cities)
  await db
    .insert(venuesTable)
    .values(SAMPLE_VENUES.map(({ id, name, city }) => ({ id, name, cityId: city.id })))

  const now = Date.now()
  const concerts = SAMPLE_ARTIST_SPECS.flatMap(({ artist, concertCount }) => {
    const random = seededRandom(artist.name)
    return tourOffsets(concertCount, random).map((offset) => {
      const venue = defined(
        SAMPLE_VENUES[Math.floor(random() * SAMPLE_VENUES.length)],
        'a random Venue',
      )
      const { timezone } = venue.city
      const today = dayOf(new Date(now).toISOString(), timezone)
      const [hour, minute] = defined(
        START_TIMES[Math.floor(random() * START_TIMES.length)],
        'a random start time',
      )
      return {
        artistId: artist.id,
        addedAt: new Date(now - Math.floor(random() * 30) * DAY_MS),
        startsAt: atWallTime(daysAfter(today, offset), hour, minute, timezone),
        venueId: venue.id,
      }
    })
  })
  await db.insert(concertsTable).values(concerts)

  console.log(
    `db:seed: inserted ${genres.length} genres, ${artists.length} artists ` +
      `(${artistGenres.length} genre links), ${cities.length} cities, ` +
      `${SAMPLE_VENUES.length} venues, ${concerts.length} concerts`,
  )
} finally {
  await db.$client.end()
}

/** `count` distinct day offsets within the tour window, soonest first. */
function tourOffsets(count: number, random: () => number): number[] {
  const offsets = new Set<number>()
  while (offsets.size < count) {
    offsets.add(1 + Math.floor(random() * TOUR_WINDOW_DAYS))
  }
  return [...offsets].sort((a, b) => a - b)
}

/** Deterministic PRNG (mulberry32) seeded from a string, so tours are stable. */
function seededRandom(seed: string): () => number {
  let state = 2166136261
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619)
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
