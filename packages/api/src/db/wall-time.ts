import type { Day, Timezone } from '@fanout/shared'

/**
 * The instant a wall-clock time on a Day happens in a timezone, e.g. 20:00 on 2030-06-01
 * in Europe/Berlin. Only the seed needs this; the app only goes from instants to Days.
 * A time skipped by a daylight saving change lands an hour later.
 */
export function atWallTime(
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
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(instant))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value)
  const wallClockAsUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour'),
    part('minute'),
    part('second'),
  )
  return wallClockAsUtc - Math.floor(instant / 1000) * 1000
}
