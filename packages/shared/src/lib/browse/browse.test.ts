import { describe, expect, it } from 'vitest'
import {
  addDays,
  browse,
  DEFAULT_BROWSE_QUERY,
  type Artist,
  type BrowseQuery,
  type BrowseResult,
  Timezone,
} from '../../index.ts'
import {
  buildArtist,
  buildConcert,
  buildGenre,
} from '../../testing/builders.ts'

const now = '2030-05-01T12:00:00.000Z'

function query(overrides: Partial<BrowseQuery> = {}): BrowseQuery {
  return { ...DEFAULT_BROWSE_QUERY, ...overrides }
}

function concertOn(artist: Artist, daysFromNow: number) {
  return buildConcert({ artist, startsAt: addDays(now, daysFromNow) })
}

function shownDays(
  result: BrowseResult,
): { day: string; concerts: string[] }[] {
  if (result.grouping !== 'date') throw new Error('expected date grouping')
  return result.days.map((day) => ({
    day: day.day,
    concerts: day.concerts.map((entry) => entry.concert.id),
  }))
}

function shownArtistNames(result: BrowseResult): string[] {
  if (result.grouping !== 'artist') throw new Error('expected artist grouping')
  return result.artists.map((group) => group.artist.name)
}

function shownConcertIds(result: BrowseResult): string[] {
  const groups = result.grouping === 'artist' ? result.artists : result.days
  return groups.flatMap((group) =>
    group.concerts.map((entry) => entry.concert.id),
  )
}

describe('browse', () => {
  it('shows Popular Artists before the Visitor picks Your Artists', () => {
    const popularNames = [
      'Fever Ray',
      'First Aid Kit',
      'Lykke Li',
      'Robyn',
      'Tove Lo',
      'Zara Larsson',
    ]
    const popular = popularNames.map((name) => buildArtist({ name }))
    const lessPopular = buildArtist({ name: 'Abba' })
    const concerts = [
      ...popular.flatMap((artist) => [
        concertOn(artist, 1),
        concertOn(artist, 2),
      ]),
      concertOn(lessPopular, 1),
    ]

    const result = browse(concerts, query(), { now })

    expect(result.source).toBe('popular')
    expect(shownArtistNames(result)).toEqual(popularNames)
  })

  it('shows only Your Artists, ranked by near Concerts then name', () => {
    const robyn = buildArtist({ name: 'Robyn' })
    const feverRay = buildArtist({ name: 'Fever Ray' })
    const notYours = buildArtist({ name: 'Lykke Li' })
    const concerts = [
      concertOn(robyn, 1),
      concertOn(feverRay, 2),
      concertOn(notYours, 3),
    ]

    const result = browse(
      concerts,
      query({ artistIds: [robyn.id, feverRay.id] }),
      { now },
    )

    expect(result.source).toBe('yours')
    // With no City selected no Concert is near, so ranking falls back to Artist name.
    expect(shownArtistNames(result)).toEqual(['Fever Ray', 'Robyn'])
  })

  it('leaves out Concerts outside the date range, counted from the day of now', () => {
    const robyn = buildArtist({ name: 'Robyn' })
    const yesterday = concertOn(robyn, -1)
    const earlierToday = buildConcert({
      artist: robyn,
      startsAt: '2030-05-01T08:00:00.000Z',
    })
    const lastDayInRange = concertOn(robyn, 29)
    const firstDayAfterRange = concertOn(robyn, 30)

    const result = browse(
      [yesterday, earlierToday, lastDayInRange, firstDayAfterRange],
      query({ artistIds: [robyn.id], dateRangeId: 'next-30-days' }),
      { now },
    )

    expect(shownConcertIds(result)).toEqual([
      earlierToday.id,
      lastDayInRange.id,
    ])
  })

  it('keeps only Artists in the chosen Genres', () => {
    const electronic = buildGenre({ name: 'Electronic' })
    const robyn = buildArtist({ name: 'Robyn', genres: [electronic] })
    const feverRay = buildArtist({
      name: 'Fever Ray',
      genres: [{ name: 'Art pop' }, electronic],
    })
    const firstAidKit = buildArtist({
      name: 'First Aid Kit',
      genres: [{ name: 'Folk' }],
    })
    const concerts = [
      concertOn(robyn, 1),
      concertOn(feverRay, 2),
      concertOn(firstAidKit, 3),
    ]

    const result = browse(concerts, query({ genreIds: [electronic.id] }), {
      now,
    })

    expect(shownArtistNames(result)).toEqual(['Fever Ray', 'Robyn'])
  })

  describe('grouping', () => {
    const robyn = buildArtist({ name: 'Robyn' })
    const feverRay = buildArtist({ name: 'Fever Ray' })
    const robynTomorrow = concertOn(robyn, 1)
    const robynNextWeek = concertOn(robyn, 7)
    const feverRayNextWeek = concertOn(feverRay, 7)
    const concerts = [robynNextWeek, feverRayNextWeek, robynTomorrow]

    it("groups by Artist with grouping artist, each Artist's Concerts soonest first", () => {
      const result = browse(concerts, query({ grouping: 'artist' }), { now })

      expect(result.grouping).toBe('artist')
      if (result.grouping !== 'artist') return
      expect(
        result.artists.map((group) => ({
          artist: group.artist.name,
          concerts: group.concerts.map((entry) => entry.concert.id),
        })),
      ).toEqual([
        { artist: 'Fever Ray', concerts: [feverRayNextWeek.id] },
        { artist: 'Robyn', concerts: [robynTomorrow.id, robynNextWeek.id] },
      ])
    })

    it('groups by Day with grouping date, Days in date order and Artists ranked within a Day', () => {
      const result = browse(concerts, query({ grouping: 'date' }), { now })

      expect(result.grouping).toBe('date')
      if (result.grouping !== 'date') return
      expect(
        result.days.map((day) => ({
          day: day.day,
          concerts: day.concerts.map((entry) => entry.concert.id),
        })),
      ).toEqual([
        { day: '2030-05-02', concerts: [robynTomorrow.id] },
        {
          day: '2030-05-08',
          concerts: [feverRayNextWeek.id, robynNextWeek.id],
        },
      ])
    })
  })

  describe('when nothing is shown', () => {
    it("says 'no-artists' when Your Artists have no upcoming Concerts", () => {
      const robyn = buildArtist({ name: 'Robyn' })
      const feverRay = buildArtist({ name: 'Fever Ray' })

      const result = browse(
        [concertOn(robyn, -1), concertOn(feverRay, 1)],
        query({ artistIds: [robyn.id] }),
        { now },
      )

      expect(shownConcertIds(result)).toEqual([])
      expect(result.empty).toBe('no-artists')
    })

    it("says 'no-artists' when there are no Your Artists and no Artist has upcoming Concerts", () => {
      const robyn = buildArtist({ name: 'Robyn' })

      const result = browse([concertOn(robyn, -1)], query(), { now })

      expect(result.empty).toBe('no-artists')
    })

    it("says 'filters-too-narrow' when there are no Your Artists and the filters hide every upcoming Concert", () => {
      const robyn = buildArtist({ name: 'Robyn', genres: [{ name: 'Pop' }] })

      const result = browse(
        [concertOn(robyn, 1)],
        query({ genreIds: [buildGenre({ name: 'Folk' }).id] }),
        { now },
      )

      expect(shownConcertIds(result)).toEqual([])
      expect(result.empty).toBe('filters-too-narrow')
    })

    it("says 'filters-too-narrow' when the upcoming Concerts of Your Artists are filtered out", () => {
      const robyn = buildArtist({ name: 'Robyn' })

      const result = browse(
        [concertOn(robyn, 60)],
        query({ artistIds: [robyn.id], dateRangeId: 'next-30-days' }),
        { now },
      )

      expect(shownConcertIds(result)).toEqual([])
      expect(result.empty).toBe('filters-too-narrow')
    })

    it('gives no reason when Concerts are shown', () => {
      const robyn = buildArtist({ name: 'Robyn' })

      const result = browse([concertOn(robyn, 1)], query(), { now })

      expect(result.empty).toBeNull()
    })
  })

  describe("Days in each Venue's local time", () => {
    const losAngeles = {
      name: 'Los Angeles',
      timezone: Timezone.parse('America/Los_Angeles'),
    }
    const berlin = { name: 'Berlin', timezone: Timezone.parse('Europe/Berlin') }
    const robyn = buildArtist({ name: 'Robyn' })

    function concertIn(city: typeof berlin, startsAt: string) {
      return buildConcert({ artist: robyn, venue: { city }, startsAt })
    }

    // 20:00 PDT on 3 May is 03:00 UTC on 4 May.
    const losAngelesEvening = concertIn(losAngeles, '2030-05-04T03:00:00.000Z')
    // 00:30 CEST on 4 May is 22:30 UTC on 3 May.
    const berlinAfterMidnight = concertIn(berlin, '2030-05-03T22:30:00.000Z')

    it("groups each Concert under its Venue's local Day, not its UTC one", () => {
      const result = browse(
        [losAngelesEvening, berlinAfterMidnight],
        query({ artistIds: [robyn.id], grouping: 'date' }),
        { now },
      )

      expect(shownDays(result)).toEqual([
        { day: '2030-05-03', concerts: [losAngelesEvening.id] },
        { day: '2030-05-04', concerts: [berlinAfterMidnight.id] },
      ])
    })

    it("lists an Artist's Concerts by local Day, even when a later Day starts sooner", () => {
      const result = browse(
        [berlinAfterMidnight, losAngelesEvening],
        query({ artistIds: [robyn.id] }),
        { now },
      )

      expect(shownConcertIds(result)).toEqual([
        losAngelesEvening.id,
        berlinAfterMidnight.id,
      ])
    })

    it("spans the shown Concerts' local Days", () => {
      const result = browse(
        [losAngelesEvening, berlinAfterMidnight],
        query({ artistIds: [robyn.id] }),
        { now },
      )

      expect(result.span).toEqual({ first: '2030-05-03', last: '2030-05-04' })
    })

    it('groups a Concert on a daylight saving changeover Day under its local Day', () => {
      // Berlin leaves summer time at 03:00 on 27 October 2030. 00:30 CEST that night is
      // still 26 October in UTC.
      const afterMidnightOnChangeover = concertIn(
        berlin,
        '2030-10-26T22:30:00.000Z',
      )

      const result = browse(
        [afterMidnightOnChangeover],
        query({
          artistIds: [robyn.id],
          grouping: 'date',
          dateRangeId: 'next-12-months',
        }),
        { now: '2030-10-01T12:00:00.000Z' },
      )

      expect(shownDays(result)).toEqual([
        { day: '2030-10-27', concerts: [afterMidnightOnChangeover.id] },
      ])
    })

    it("shows a Concert that is today in its Venue's City though already yesterday in UTC", () => {
      // 05:00 UTC on 1 May is still 30 April in Los Angeles.
      const earlyMorningUtc = '2030-05-01T05:00:00.000Z'
      // 16:00 PDT on 30 April.
      const laterToday = concertIn(losAngeles, '2030-04-30T23:00:00.000Z')

      const result = browse([laterToday], query({ artistIds: [robyn.id] }), {
        now: earlyMorningUtc,
      })

      expect(shownConcertIds(result)).toEqual([laterToday.id])
    })

    it("leaves out a Concert whose Day has passed in its Venue's City though it is still today in UTC", () => {
      // 23:00 UTC on 1 May is already 2 May in Berlin.
      const lateEveningUtc = '2030-05-01T23:00:00.000Z'
      // 22:00 CEST on 1 May.
      const lastNight = concertIn(berlin, '2030-05-01T20:00:00.000Z')

      const result = browse([lastNight], query({ artistIds: [robyn.id] }), {
        now: lateEveningUtc,
      })

      expect(shownConcertIds(result)).toEqual([])
      expect(result.empty).toBe('no-artists')
    })

    it("ends the Date Range the given number of Days after the Venue's today", () => {
      // 05:00 UTC on 1 May is still 30 April in Los Angeles, so the last Day in a
      // 30-day range there is 29 May.
      const earlyMorningUtc = '2030-05-01T05:00:00.000Z'
      // 20:00 PDT on 29 May.
      const lastDayInRange = concertIn(losAngeles, '2030-05-30T03:00:00.000Z')
      // 01:00 PDT on 30 May.
      const firstDayAfterRange = concertIn(
        losAngeles,
        '2030-05-30T08:00:00.000Z',
      )

      const result = browse(
        [lastDayInRange, firstDayAfterRange],
        query({ artistIds: [robyn.id], dateRangeId: 'next-30-days' }),
        { now: earlyMorningUtc },
      )

      expect(shownConcertIds(result)).toEqual([lastDayInRange.id])
    })
  })
})
