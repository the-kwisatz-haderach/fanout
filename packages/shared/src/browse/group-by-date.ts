import { compareDatetimes, startOfDay, type IsoDatetime } from '../iso-date.ts'
import type { ArtistGroup, DateEntry, DayGroup } from './result.ts'

/**
 * Regroups by-artist groups under day headings, in date order. Within a day, dates keep
 * the artist order of the groups, so by-artist ranking carries over to by-date.
 */
export function groupByDate(artists: readonly ArtistGroup[]): DayGroup[] {
  const days = new Map<IsoDatetime, DateEntry[]>()
  for (const group of artists) {
    for (const entry of group.dates) {
      const dayStart = startOfDay(entry.concert.date)
      const day = days.get(dayStart)
      if (day) day.push(entry)
      else days.set(dayStart, [entry])
    }
  }
  return [...days.keys()]
    .sort(compareDatetimes)
    .map((dayStart) => ({ dayStart, dates: days.get(dayStart) ?? [] }))
}
