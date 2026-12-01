import { Timezone, type Artist, type City, type Genre, type Venue } from '@fanout/shared'

import type { Database } from '../../db/index.ts'

/** Every list is ordered by name, then by id for equal names. */
export interface CatalogRepository {
  findArtists: () => Promise<Artist[]>
  findGenres: () => Promise<Genre[]>
  findVenues: () => Promise<Venue[]>
  findCities: () => Promise<City[]>
}

const byName = { name: 'asc', id: 'asc' } as const

export function createCatalogRepository(db: Database): CatalogRepository {
  return {
    findArtists: () =>
      db.query.artists.findMany({
        columns: { id: true, name: true },
        with: { genres: { columns: { id: true, name: true }, orderBy: byName } },
        orderBy: byName,
      }),
    findGenres: () =>
      db.query.genres.findMany({ columns: { id: true, name: true }, orderBy: byName }),
    findVenues: async () => {
      const rows = await db.query.venues.findMany({
        columns: { id: true, name: true },
        with: { city: { columns: { id: true, name: true, timezone: true } } },
        orderBy: byName,
      })
      return rows.map((venue) => ({ ...venue, city: withTimezone(venue.city) }))
    },
    findCities: async () => {
      const rows = await db.query.cities.findMany({
        columns: { id: true, name: true, timezone: true },
        orderBy: byName,
      })
      return rows.map(withTimezone)
    },
  }
}

function withTimezone(city: { id: string; name: string; timezone: string }): City {
  return { ...city, timezone: Timezone.parse(city.timezone) }
}
