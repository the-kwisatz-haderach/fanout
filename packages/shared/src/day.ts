import * as z from 'zod'

import type { IsoDatetime } from './iso-date.ts'

function isIanaTimezone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

/** An IANA timezone, e.g. `Europe/Berlin`, that this runtime knows. */
export const Timezone = z
  .string()
  .refine(isIanaTimezone, 'Not a known IANA timezone')
  .brand<'Timezone'>()
export type Timezone = z.infer<typeof Timezone>

/** A calendar Day, e.g. `2030-06-01`. Sorts correctly as a string. */
export const Day = z.iso.date().brand<'Day'>()
export type Day = z.infer<typeof Day>

const dayFormatters = new Map<Timezone, Intl.DateTimeFormat>()

function dayFormatter(timezone: Timezone): Intl.DateTimeFormat {
  let formatter = dayFormatters.get(timezone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    dayFormatters.set(timezone, formatter)
  }
  return formatter
}

/** The Day an instant falls on in a timezone. */
export function dayOf(instant: IsoDatetime, timezone: Timezone): Day {
  const parts = dayFormatter(timezone).formatToParts(new Date(instant))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''
  return Day.parse(`${part('year')}-${part('month')}-${part('day')}`)
}

const DAY_MS = 24 * 60 * 60 * 1000

/** The Day a number of Days after another. Days have no daylight saving, so UTC arithmetic is exact. */
export function daysAfter(day: Day, days: number): Day {
  const midnightUtc = Date.parse(`${day}T00:00:00.000Z`) + days * DAY_MS
  return Day.parse(new Date(midnightUtc).toISOString().slice(0, 10))
}

/** The first and last of some Days. */
export interface DaySpan {
  first: Day
  last: Day
}

export function daySpan(days: Iterable<Day>): DaySpan | null {
  const sorted = [...days].sort()
  const first = sorted[0]
  const last = sorted.at(-1)
  return first !== undefined && last !== undefined ? { first, last } : null
}
