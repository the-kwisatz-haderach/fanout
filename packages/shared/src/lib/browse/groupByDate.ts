import { concertDay } from '../concert/index.ts'
import type { Day } from '../time/day.ts'
import type { ArtistGroup, ConcertEntry, DayGroup } from './result.ts'

/**
 * Regroups by-artist groups under Day headings, in date order. Within a Day, concerts keep
 * the artist order of the groups, so by-artist ranking carries over to by-date.
 */
export function groupByDate(artists: readonly ArtistGroup[]): DayGroup[] {
  const days = new Map<Day, ConcertEntry[]>()
  for (const group of artists) {
    for (const entry of group.concerts) {
      const day = concertDay(entry.concert)
      const entries = days.get(day)
      if (entries) entries.push(entry)
      else days.set(day, [entry])
    }
  }
  return [...days.keys()]
    .sort()
    .map((day) => ({ day, concerts: days.get(day) ?? [] }))
}
