import { compareDatetimes, startOfDay, type IsoDatetime } from '../iso-date.ts'
import type { ArtistGroup, ConcertEntry, DayGroup } from './result.ts'

/**
 * Regroups by-artist groups under Day headings, in date order. Within a Day, concerts keep
 * the artist order of the groups, so by-artist ranking carries over to by-date.
 */
export function groupByDate(artists: readonly ArtistGroup[]): DayGroup[] {
  const days = new Map<IsoDatetime, ConcertEntry[]>()
  for (const group of artists) {
    for (const entry of group.concerts) {
      const dayStart = startOfDay(entry.concert.date)
      const day = days.get(dayStart)
      if (day) day.push(entry)
      else days.set(dayStart, [entry])
    }
  }
  return [...days.keys()]
    .sort(compareDatetimes)
    .map((dayStart) => ({ dayStart, concerts: days.get(dayStart) ?? [] }))
}
