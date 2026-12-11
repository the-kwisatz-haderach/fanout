import { Timezone, type Concert, type ConcertFilters } from '@fanout/shared'

import type { Database } from '../../db/index.ts'

export interface ConcertsRepository {
  find: (filters: ConcertFilters) => Promise<Concert[]>
}

export function createConcertsRepository(db: Database): ConcertsRepository {
  return {
    find: async (filters) => {
      const rows = await db.query.concerts.findMany({
        columns: { id: true, addedAt: true, startsAt: true },
        ...(filters.cityId && { where: { venue: { cityId: filters.cityId } } }),
        with: {
          artist: {
            columns: { id: true, name: true },
            with: { genres: { columns: { id: true, name: true } } },
          },
          venue: {
            columns: { id: true, name: true },
            with: {
              city: {
                columns: { id: true, name: true, timezone: true },
              },
            },
          },
        },
        orderBy: { startsAt: 'asc', id: 'asc' },
      })
      return rows.map((c) => ({
        ...c,
        addedAt: c.addedAt.toISOString(),
        startsAt: c.startsAt.toISOString(),
        venue: {
          ...c.venue,
          city: {
            ...c.venue.city,
            timezone: Timezone.parse(c.venue.city.timezone),
          },
        },
      }))
    },
  }
}
