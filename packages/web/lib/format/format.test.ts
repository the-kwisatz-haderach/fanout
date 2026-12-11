import { Concert, Day, Timezone } from "@fanout/shared";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { startTime } from "./format";

// Tests run in Pacific/Kiritimati (UTC+14), where a Day's UTC midnight is still the same
// calendar date. So the Day tests also run in Pacific/Pago_Pago (UTC−11), where it is the
// day before: there, a formatter that loses its `timeZone: "UTC"` shows the wrong date.
describe.each(["Pacific/Kiritimati", "Pacific/Pago_Pago"])("Day formatting in %s", (timeZone) => {
  const pinnedTimeZone = process.env.TZ;
  let format: Awaited<ReturnType<typeof loadFormat>>;
  const newYearsEve = Day.parse("2026-12-31");

  // format.ts builds its formatters on load, so it is loaded afresh in each timezone.
  async function loadFormat() {
    vi.resetModules();
    return import("./format");
  }

  beforeAll(async () => {
    process.env.TZ = timeZone;
    format = await loadFormat();
  });

  afterAll(() => {
    process.env.TZ = pinnedTimeZone;
  });

  it("heads results with the Day's own calendar date", () => {
    expect(format.dayHeading(newYearsEve)).toBe("Thu 31 Dec");
  });

  it("spells out the Day's own calendar date in full", () => {
    expect(format.fullDay(newYearsEve)).toBe("Thursday, 31 December 2026");
  });

  it("labels a span of Days with their own calendar dates", () => {
    expect(format.daySpanLabel({ first: Day.parse("2026-11-28"), last: newYearsEve })).toBe(
      "28 Nov – 31 Dec",
    );
  });

  it("labels a single-Day span with that Day alone", () => {
    expect(format.daySpanLabel({ first: newYearsEve, last: newYearsEve })).toBe("31 Dec");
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
