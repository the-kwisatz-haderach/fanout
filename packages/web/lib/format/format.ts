import {
  concertDay,
  plural,
  type Concert,
  type Day,
  type DaySpan,
  type ShownConcertsSummary,
  type Timezone,
} from "@fanout/shared";

/*
 * Presentation-only formatting of browse results. A Day is already in its Venue's local
 * time, so Days are formatted as UTC calendar dates; start times are formatted in the
 * Venue's timezone. Either way, server and browser agree.
 */

const weekdayDay = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const full = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const clockFormatters = new Map<Timezone, Intl.DateTimeFormat>();

function clock(timezone: Timezone): Intl.DateTimeFormat {
  let formatter = clockFormatters.get(timezone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: timezone,
    });
    clockFormatters.set(timezone, formatter);
  }
  return formatter;
}

function asDate(day: Day): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/** Short parts of a Day for a concert row, e.g. `{ day: "Fri 4", month: "Dec" }`. */
export function dayParts(day: Day): { day: string; month: string } {
  return { day: weekdayDay.format(asDate(day)), month: month.format(asDate(day)) };
}

/** Unambiguous Day for screen readers and `<time>` titles, e.g. "Friday 4 December 2026". */
export function fullDay(day: Day): string {
  return full.format(asDate(day));
}

/** A Concert's start time in its Venue's local time, e.g. "20:00". */
export function startTime(concert: Concert): string {
  return clock(concert.venue.city.timezone).format(new Date(concert.startsAt));
}

/** A Concert's Day and start time, e.g. "Friday 4 December 2026, 20:00". */
export function fullStart(concert: Concert): string {
  return `${fullDay(concertDay(concert))}, ${startTime(concert)}`;
}

/** e.g. "12 concerts · 7 cities · 3 Dec – 14 Apr". */
export function shownConcertsSummaryLine({ concertCount, cityCount, span }: ShownConcertsSummary): string {
  return [plural(concertCount, "concert"), plural(cityCount, "city", "cities"), daySpanLabel(span)].join(
    " · ",
  );
}

/** e.g. "28 Nov – 15 Dec", or "28 Nov" for a single Day. */
export function daySpanLabel(span: DaySpan): string {
  const first = dayMonth.format(asDate(span.first));
  return span.first === span.last ? first : `${first} – ${dayMonth.format(asDate(span.last))}`;
}

/** Day heading for by-date results, e.g. "Fri 4 Dec". */
export function dayHeading(day: Day): string {
  const { day: weekday, month } = dayParts(day);
  return `${weekday} ${month}`;
}
