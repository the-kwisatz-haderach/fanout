import { Concert, Day, Timezone } from "@fanout/shared";
import { describe, expect, it } from "vitest";
import { dayHeading, daySpanLabel, fullDay, startTime } from "./format";

// Tests run in Pacific/Kiritimati (UTC+14), so these also check that a Day is never
// shifted into the process's timezone.

describe("Day formatting", () => {
  const newYearsEve = Day.parse("2026-12-31");

  it("heads results with the Day's own calendar date", () => {
    expect(dayHeading(newYearsEve)).toBe("Thu 31 Dec");
  });

  it("spells out the Day's own calendar date in full", () => {
    expect(fullDay(newYearsEve)).toBe("Thursday, 31 December 2026");
  });

  it("labels a span of Days with their own calendar dates", () => {
    expect(daySpanLabel({ first: Day.parse("2026-11-28"), last: newYearsEve })).toBe(
      "28 Nov – 31 Dec",
    );
  });

  it("labels a single-Day span with that Day alone", () => {
    expect(daySpanLabel({ first: newYearsEve, last: newYearsEve })).toBe("31 Dec");
  });
});

describe("startTime", () => {
  it("shows the start time in the Venue's local time, not the process's", () => {
    const concert = Concert.parse({
      id: crypto.randomUUID(),
      artist: { id: crypto.randomUUID(), name: "The Knife", genres: [] },
      venue: {
        id: crypto.randomUUID(),
        name: "The Fonda",
        city: {
          id: crypto.randomUUID(),
          name: "Los Angeles",
          timezone: Timezone.parse("America/Los_Angeles"),
        },
      },
      addedAt: "2030-01-01T12:00:00.000Z",
      // 20:00 PDT on 1 June; 17:00 on 2 June in Kiritimati.
      startsAt: "2030-06-02T03:00:00.000Z",
    });

    expect(startTime(concert)).toBe("20:00");
  });
});
