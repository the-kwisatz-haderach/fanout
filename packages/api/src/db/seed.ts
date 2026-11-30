/**
 * Fills the local database with fictional dummy data. Re-runnable: it empties
 * the tables first. Importing `./index.ts` applies any pending migrations.
 *
 * Cities are real places; every band and venue is invented.
 */
import { sql } from 'drizzle-orm'

import { db } from './index.ts'
import { assertLocalDatabase } from './local-only.ts'
import { artistsTable, concertsTable, genresTable } from './schema.ts'

assertLocalDatabase('db:seed')

const GENRES = [
  'Post-punk',
  'Shoegaze',
  'Indie folk',
  'Synth-pop',
  'Hardcore',
  'Dream pop',
  'Garage rock',
  'Jazz',
] as const

type GenreName = (typeof GENRES)[number]

/** Band name, its genre, and how many tour dates to generate. */
const ARTISTS: ReadonlyArray<[string, GenreName, number]> = [
  ['Moth Parade', 'Post-punk', 12],
  ['Holloway Static', 'Hardcore', 9],
  ['Saltglass', 'Shoegaze', 7],
  ['Ines Varga', 'Indie folk', 5],
  ['Velvet Antenna', 'Synth-pop', 15],
  ['The Narrow Sea', 'Dream pop', 4],
  ['Grey Meridian', 'Post-punk', 6],
  ['Fern & Fathom', 'Indie folk', 3],
  ['Pale Harbour', 'Shoegaze', 8],
  ['Copper Lungs', 'Hardcore', 11],
  ['Silt Choir', 'Dream pop', 2],
  ['Neon Psalter', 'Synth-pop', 10],
  ['Ostrich Theory', 'Garage rock', 6],
  ['Glasshouse Weather', 'Shoegaze', 13],
  ['Lowtide Assembly', 'Jazz', 4],
  ['Sunday Antlers', 'Garage rock', 10],
  ['Västerhavet Kollektiv', 'Jazz', 1],
]

/** [venue, city] */
const VENUES: ReadonlyArray<[string, string]> = [
  ['Northgate Hall', 'Stockholm'],
  ['Södra Lampan', 'Stockholm'],
  ['Kollektiv', 'Gothenburg'],
  ['Pier 9', 'Gothenburg'],
  ['The Lantern Room', 'Malmö'],
  ['Grünerløkka Sound House', 'Oslo'],
  ['Vester Bunker', 'Copenhagen'],
  ['Spree Pumpwerk', 'Berlin'],
  ['Dockside Kantine', 'Hamburg'],
  ['De Groene Sluis', 'Amsterdam'],
  ["The Cartographers' Arms", 'London'],
  ['Ancoats Boiler Room', 'Manchester'],
]

/** How far ahead tours run, in days from now. */
const TOUR_WINDOW_DAYS = 180
const DAY_MS = 24 * 60 * 60 * 1000

try {
  await db.execute(
    sql`truncate ${concertsTable}, ${artistsTable}, ${genresTable} restart identity cascade`,
  )

  const genres = await db
    .insert(genresTable)
    .values(GENRES.map((name) => ({ name })))
    .returning()
  const genreId = new Map(genres.map((g) => [g.name, g.id]))

  const artists = await db
    .insert(artistsTable)
    .values(
      ARTISTS.map(([name, genre]) => ({ name, genreId: genreId.get(genre)! })),
    )
    .returning()

  const now = Date.now()
  const concerts = artists.flatMap((artist, i) => {
    const [, , dates] = ARTISTS[i]!
    const random = seededRandom(artist.name)
    return tourOffsets(dates, random).map((offset) => {
      const [venue, city] = VENUES[Math.floor(random() * VENUES.length)]!
      const date = new Date(now + offset * DAY_MS)
      date.setUTCHours(19, 0, 0, 0)
      return {
        artistId: artist.id,
        addedAt: new Date(now - Math.floor(random() * 30) * DAY_MS),
        date,
        city,
        venue,
      }
    })
  })
  await db.insert(concertsTable).values(concerts)

  console.log(
    `db:seed: inserted ${genres.length} genres, ${artists.length} artists, ${concerts.length} concerts`,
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
  let state = [...seed].reduce(
    (h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619),
    2166136261,
  )
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
