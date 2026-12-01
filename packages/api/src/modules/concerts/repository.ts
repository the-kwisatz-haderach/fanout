import type { Concert } from '@fanout/shared'

import type { Database } from '../../db/index.ts'

export interface ConcertsRepository {
  findAll: () => Promise<Concert[]>
}

export function createConcertsRepository(db: Database): ConcertsRepository {
  return {
    findAll: async () => {
      const rows = await db.query.concerts.findMany({
        columns: { id: true, addedAt: true, date: true },
        with: {
          artist: {
            columns: { id: true, name: true },
            with: { genres: { columns: { id: true, name: true } } },
          },
          venue: {
            columns: { id: true, name: true },
            with: { city: { columns: { id: true, name: true } } },
          },
        },
        orderBy: { date: 'asc', id: 'asc' },
      })
      return rows.map((c) => ({
        ...c,
        addedAt: c.addedAt.toISOString(),
        date: c.date.toISOString(),
      }))
    },
  }
}
