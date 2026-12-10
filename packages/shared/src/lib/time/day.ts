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

const wallClockFormatters = new Map<Timezone, Intl.DateTimeFormat>()

function wallClockFormatter(timezone: Timezone): Intl.DateTimeFormat {
  let formatter = wallClockFormatters.get(timezone)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
    wallClockFormatters.set(timezone, formatter)
  }
  return formatter
}

interface WallClock {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

/** What a clock on the wall in a timezone shows at an instant. */
function wallClockAt(instant: Date, timezone: Timezone): WallClock {
  const parts = wallClockFormatter(timezone).formatToParts(instant)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value)
  return {
    year: part('year'),
    month: part('month'),
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
    second: part('second'),
  }
}

/** The Day an instant falls on in a timezone. */
export function dayOf(instant: IsoDatetime, timezone: Timezone): Day {
  const { year, month, day } = wallClockAt(new Date(instant), timezone)
  const twoDigits = (value: number) => String(value).padStart(2, '0')
  return Day.parse(`${year}-${twoDigits(month)}-${twoDigits(day)}`)
}

/**
 * The instant a local time on a Day happens in a timezone, e.g. 20:00 on 2030-06-01 in
 * Europe/Berlin. Local times that daylight saving changes make ambiguous resolve like so:
 * - A local time skipped when clocks go forward lands an hour later.
 * - A local time that happens twice when clocks go back resolves to the later instant.
 */
export function instantAt(
  day: Day,
  hour: number,
  minute: number,
  timezone: Timezone,
): Date {
  const [year, month, date] = day.split('-').map(Number)
  const asIfUtc = Date.UTC(year ?? 0, (month ?? 1) - 1, date ?? 1, hour, minute)
  // Two passes: the offset at the first guess can differ from the offset at the answer
  // when a daylight saving change falls between them.
  const guess = asIfUtc - offsetMs(asIfUtc, timezone)
  return new Date(asIfUtc - offsetMs(guess, timezone))
}

/** How far ahead of UTC the timezone's wall clock is at an instant. */
function offsetMs(instant: number, timezone: Timezone): number {
  const { year, month, day, hour, minute, second } = wallClockAt(
    new Date(instant),
    timezone,
  )
  const wallClockAsUtc = Date.UTC(year, month - 1, day, hour, minute, second)
  return wallClockAsUtc - Math.floor(instant / 1000) * 1000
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
