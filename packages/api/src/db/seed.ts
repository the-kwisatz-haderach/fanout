/**
 * Fills the local database with fictional dummy data. Re-runnable: it empties
 * the tables first, after applying any pending migrations.
 *
 * Cities are real places; every artist and venue is invented.
 */
import { dayOf, daysAfter, Timezone } from '@fanout/shared'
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

/** Artist name, its genres, and how many tour dates to generate. */
const ARTISTS: readonly [string, GenreName[], number][] = [
  ['Moth Parade', ['Post-punk'], 12],
  ['Holloway Static', ['Hardcore', 'Post-punk'], 9],
  ['Saltglass', ['Shoegaze', 'Dream pop'], 7],
  ['Ines Varga', ['Indie folk'], 5],
  ['Velvet Antenna', ['Synth-pop'], 15],
  ['The Narrow Sea', ['Dream pop', 'Indie folk'], 4],
  ['Grey Meridian', ['Post-punk', 'Synth-pop'], 6],
  ['Fern & Fathom', ['Indie folk'], 3],
  ['Pale Harbour', ['Shoegaze'], 8],
  ['Copper Lungs', ['Hardcore', 'Garage rock'], 11],
  ['Silt Choir', ['Dream pop'], 2],
  ['Neon Psalter', ['Synth-pop', 'Post-punk', 'Dream pop'], 10],
  ['Ostrich Theory', ['Garage rock'], 6],
  ['Glasshouse Weather', ['Shoegaze', 'Dream pop', 'Post-punk'], 13],
  ['Lowtide Assembly', ['Jazz'], 4],
  ['Sunday Antlers', ['Garage rock', 'Post-punk'], 10],
  ['Västerhavet Kollektiv', ['Jazz', 'Indie folk'], 1],
]

/** [venue, city] */
const VENUES: readonly [string, string][] = [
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
  ['Bowery Lamp Works', 'New York'],
  ['Gowanus Signal Box', 'New York'],
  ['Echo Basin', 'Los Angeles'],
]

const CITY_TIMEZONES: Record<string, Timezone> = Object.fromEntries(
  Object.entries({
    Stockholm: 'Europe/Stockholm',
    Gothenburg: 'Europe/Stockholm',
    Malmö: 'Europe/Stockholm',
    Oslo: 'Europe/Oslo',
    Copenhagen: 'Europe/Copenhagen',
    Berlin: 'Europe/Berlin',
    Hamburg: 'Europe/Berlin',
    Amsterdam: 'Europe/Amsterdam',
    London: 'Europe/London',
    Manchester: 'Europe/London',
    'New York': 'America/New_York',
    'Los Angeles': 'America/Los_Angeles',
  }).map(([city, timezone]) => [city, Timezone.parse(timezone)]),
)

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

function cityTimezone(city: string): Timezone {
  return defined(CITY_TIMEZONES[city], `timezone of ${city}`)
}

try {
  await migrateDatabase(db)
  await db.execute(
    sql`truncate ${concertsTable}, ${venuesTable}, ${citiesTable}, ${artistGenresTable}, ${artistsTable}, ${genresTable} restart identity cascade`,
  )

  const genres = await db
    .insert(genresTable)
    .values(GENRES.map((name) => ({ name })))
    .returning()
  const genreId = new Map(genres.map((g) => [g.name, g.id]))

  const artists = await db
    .insert(artistsTable)
    .values(ARTISTS.map(([name]) => ({ name })))
    .returning()

  const artistGenres = artists.flatMap((artist, i) => {
    const [, genreNames] = defined(ARTISTS[i], `ARTISTS[${i}]`)
    return genreNames.map((name) => ({
      artistId: artist.id,
      genreId: defined(genreId.get(name), `Genre ${name}`),
    }))
  })
  await db.insert(artistGenresTable).values(artistGenres)

  const cities = await db
    .insert(citiesTable)
    .values(
      [...new Set(VENUES.map(([, city]) => city))].map((name) => ({
        name,
        timezone: cityTimezone(name),
      })),
    )
    .returning()
  const cityId = new Map(cities.map((c) => [c.name, c.id]))

  const venues = await db
    .insert(venuesTable)
    .values(
      VENUES.map(([name, city]) => ({
        name,
        cityId: defined(cityId.get(city), `City ${city}`),
      })),
    )
    .returning()

  const now = Date.now()
  const timezoneOfCity = new Map(cities.map((c) => [c.id, Timezone.parse(c.timezone)]))
  const concerts = artists.flatMap((artist, i) => {
    const [, , dates] = defined(ARTISTS[i], `ARTISTS[${i}]`)
    const random = seededRandom(artist.name)
    return tourOffsets(dates, random).map((offset) => {
      const venue = defined(
        venues[Math.floor(random() * venues.length)],
        'a random Venue',
      )
      const timezone = defined(timezoneOfCity.get(venue.cityId), 'Venue City')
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
      `${venues.length} venues, ${concerts.length} concerts`,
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
