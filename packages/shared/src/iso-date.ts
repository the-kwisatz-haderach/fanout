import * as z from 'zod'

export const IsoDatetime = z.iso.datetime()
export type IsoDatetime = z.infer<typeof IsoDatetime>

const DAY_MS = 24 * 60 * 60 * 1000

export interface DateSpan {
  first: IsoDatetime
  last: IsoDatetime
}

// Calendar days are taken in UTC so server and browser agree on the day.
export function startOfDay(datetime: IsoDatetime): IsoDatetime {
  const date = new Date(datetime)
  date.setUTCHours(0, 0, 0, 0)
  return date.toISOString()
}

export function isSameDay(a: IsoDatetime, b: IsoDatetime): boolean {
  return startOfDay(a) === startOfDay(b)
}

export function addDays(datetime: IsoDatetime, days: number): IsoDatetime {
  return new Date(Date.parse(datetime) + days * DAY_MS).toISOString()
}

// Compares instants, not strings: equal instants can be written with or without milliseconds.
export function compareDatetimes(a: IsoDatetime, b: IsoDatetime): number {
  return Date.parse(a) - Date.parse(b)
}

export function dateSpan(dates: Iterable<IsoDatetime>): DateSpan | null {
  const sorted = [...dates].sort(compareDatetimes)
  const first = sorted[0]
  const last = sorted.at(-1)
  return first !== undefined && last !== undefined
    ? { first, last }
    : null
}
