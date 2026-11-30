import { compareDatetimes, startOfDay, type IsoDatetime } from '../iso-date.ts'
import type { BandGroup, DateEntry, DayGroup } from './result.ts'

/**
 * Regroups by-band groups under day headings, in date order. Within a day, dates keep
 * the band order of the groups, so by-band ranking carries over to by-date.
 */
export function groupByDate(bands: readonly BandGroup[]): DayGroup[] {
  const days = new Map<IsoDatetime, DateEntry[]>()
  for (const group of bands) {
    for (const entry of group.dates) {
      const dayStart = startOfDay(entry.concert.startsAt)
      const day = days.get(dayStart)
      if (day) day.push(entry)
      else days.set(dayStart, [entry])
    }
  }
  return [...days.keys()]
    .sort(compareDatetimes)
    .map((dayStart) => ({ dayStart, dates: days.get(dayStart) ?? [] }))
}
