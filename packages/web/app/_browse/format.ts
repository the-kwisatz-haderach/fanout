import {
  isSameDay,
  plural,
  type DateSpan,
  type IsoDatetime,
  type ShownConcertsSummary,
} from "@fanout/shared";

/*
 * Presentation-only formatting of browse results. Dates are formatted in UTC so
 * server and browser agree on the day.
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

/** Short parts for a concert row's start time, e.g. `{ day: "Fri 4", month: "Dec" }`. */
export function dateParts(datetime: IsoDatetime): { day: string; month: string } {
  const date = new Date(datetime);
  return { day: weekdayDay.format(date), month: month.format(date) };
}

/** Unambiguous date for screen readers and `<time>` titles. */
export function fullDate(datetime: IsoDatetime): string {
  return full.format(new Date(datetime));
}

/** e.g. "12 concerts · 7 cities · 3 Dec – 14 Apr". */
export function shownConcertsSummaryLine({ concertCount, cityCount, span }: ShownConcertsSummary): string {
  return [plural(concertCount, "concert"), plural(cityCount, "city", "cities"), dateSpanLabel(span)].join(
    " · ",
  );
}

/** e.g. "28 Nov – 15 Dec", or "28 Nov" for a single day. */
export function dateSpanLabel(span: DateSpan): string {
  const first = dayMonth.format(new Date(span.first));
  return isSameDay(span.first, span.last)
    ? first
    : `${first} – ${dayMonth.format(new Date(span.last))}`;
}

/** Day heading for by-date results, e.g. "Fri 4 Dec". */
export function dayHeading(datetime: IsoDatetime): string {
  const { day, month } = dateParts(datetime);
  return `${day} ${month}`;
}
