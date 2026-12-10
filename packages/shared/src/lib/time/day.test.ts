import { describe, expect, it } from 'vitest'
import { Day, dayOf, daysAfter, instantAt, Timezone } from '../../index.ts'
import { SAMPLE_CITIES } from '../sample-data/sample-catalog.ts'

const losAngeles = Timezone.parse('America/Los_Angeles')
const berlin = Timezone.parse('Europe/Berlin')
const sydney = Timezone.parse('Australia/Sydney')

describe('dayOf', () => {
  it('puts an evening Concert in Los Angeles on its local Day, not the UTC one', () => {
    // 20:00 PDT on 1 June is 03:00 UTC on 2 June.
    expect(dayOf('2030-06-02T03:00:00.000Z', losAngeles)).toBe('2030-06-01')
  })

  it('puts a Concert just after midnight in Berlin on its local Day, not the UTC one', () => {
    // 00:30 CEST on 2 June is 22:30 UTC on 1 June.
    expect(dayOf('2030-06-01T22:30:00.000Z', berlin)).toBe('2030-06-02')
  })
})

describe('instantAt', () => {
  it('gives the instant an evening start time happens in Berlin', () => {
    expect(
      instantAt(Day.parse('2030-06-01'), 20, 0, berlin).toISOString(),
    ).toBe('2030-06-01T18:00:00.000Z')
  })

  it("lands a time skipped by Berlin's spring gap an hour later", () => {
    // Clocks go from 02:00 CET to 03:00 CEST on 31 March 2030, so 02:30 never happens.
    expect(
      instantAt(Day.parse('2030-03-31'), 2, 30, berlin).toISOString(),
    ).toBe('2030-03-31T01:30:00.000Z')
  })

  it("resolves a time repeated in Berlin's autumn overlap to the later instant", () => {
    // Clocks go from 03:00 CEST back to 02:00 CET on 27 October 2030, so 02:30 happens at
    // 00:30 UTC and again at 01:30 UTC.
    expect(
      instantAt(Day.parse('2030-10-27'), 2, 30, berlin).toISOString(),
    ).toBe('2030-10-27T01:30:00.000Z')
  })

  it('follows Sydney, where daylight saving runs in the southern summer', () => {
    // AEDT (UTC+11) in January, AEST (UTC+10) in July.
    expect(
      instantAt(Day.parse('2030-01-15'), 20, 0, sydney).toISOString(),
    ).toBe('2030-01-15T09:00:00.000Z')
    expect(
      instantAt(Day.parse('2030-07-15'), 20, 0, sydney).toISOString(),
    ).toBe('2030-07-15T10:00:00.000Z')
  })

  it('keeps a start just after midnight on its local Day', () => {
    const instant = instantAt(Day.parse('2030-06-02'), 0, 30, berlin)
    expect(instant.toISOString()).toBe('2030-06-01T22:30:00.000Z')
    expect(dayOf(instant.toISOString(), berlin)).toBe('2030-06-02')
  })

  const timezones = [
    ...new Set([
      ...Object.values(SAMPLE_CITIES).map((city) => city.timezone),
      sydney,
    ]),
  ]
  const daysOf2030 = Array.from({ length: 365 }, (_, index) =>
    daysAfter(Day.parse('2030-01-01'), index),
  )

  it.each(timezones)(
    'round-trips every Day of 2030 through dayOf in %s',
    (timezone) => {
      for (const day of daysOf2030) {
        for (const [hour, minute] of [
          [0, 30],
          [20, 0],
        ] as const) {
          expect(
            dayOf(
              instantAt(day, hour, minute, timezone).toISOString(),
              timezone,
            ),
          ).toBe(day)
        }
      }
    },
  )
})

describe('Timezone', () => {
  it('rejects a name that is not an IANA timezone', () => {
    expect(Timezone.safeParse('Mars/Olympus_Mons').success).toBe(false)
  })
})
