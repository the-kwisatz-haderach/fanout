import * as z from 'zod'

export const IsoDatetime = z.iso.datetime()
export type IsoDatetime = z.infer<typeof IsoDatetime>

const DAY_MS = 24 * 60 * 60 * 1000

export function addDays(datetime: IsoDatetime, days: number): IsoDatetime {
  return new Date(Date.parse(datetime) + days * DAY_MS).toISOString()
}

// Compares instants, not strings: equal instants can be written with or without milliseconds.
export function compareDatetimes(a: IsoDatetime, b: IsoDatetime): number {
  return Date.parse(a) - Date.parse(b)
}
