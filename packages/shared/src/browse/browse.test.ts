import { describe, expect, it } from 'vitest'
import {
  addDays,
  browse,
  DEFAULT_BROWSE_QUERY,
  type Artist,
  type BrowseQuery,
  type BrowseResult,
} from '../index.ts'
import { buildArtist, buildConcert, buildGenre } from '../test-helpers/builders.ts'

const now = '2030-05-01T12:00:00.000Z'

function query(overrides: Partial<BrowseQuery> = {}): BrowseQuery {
  return { ...DEFAULT_BROWSE_QUERY, ...overrides }
}

function concertOn(artist: Artist, daysFromNow: number) {
  return buildConcert({ artist, date: addDays(now, daysFromNow) })
}

function shownArtistNames(result: BrowseResult): string[] {
  if (result.grouping !== 'artist') throw new Error('expected artist grouping')
  return result.artists.map((group) => group.artist.name)
}

function shownConcertIds(result: BrowseResult): string[] {
  const groups = result.grouping === 'artist' ? result.artists : result.days
  return groups.flatMap((group) => group.concerts.map((entry) => entry.concert.id))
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
      ...popular.flatMap((artist) => [concertOn(artist, 1), concertOn(artist, 2)]),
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
      date: '2030-05-01T08:00:00.000Z',
    })
    const lastDayInRange = concertOn(robyn, 29)
    const firstDayAfterRange = concertOn(robyn, 30)

    const result = browse(
      [yesterday, earlierToday, lastDayInRange, firstDayAfterRange],
      query({ artistIds: [robyn.id], dateRangeId: 'next-30-days' }),
      { now },
    )

    expect(shownConcertIds(result)).toEqual([earlierToday.id, lastDayInRange.id])
  })

  it('keeps only Artists in the chosen Genres', () => {
    const electronic = buildGenre({ name: 'Electronic' })
    const robyn = buildArtist({ name: 'Robyn', genres: [electronic] })
    const feverRay = buildArtist({
      name: 'Fever Ray',
      genres: [{ name: 'Art pop' }, electronic],
    })
    const firstAidKit = buildArtist({ name: 'First Aid Kit', genres: [{ name: 'Folk' }] })
    const concerts = [
      concertOn(robyn, 1),
      concertOn(feverRay, 2),
      concertOn(firstAidKit, 3),
    ]

    const result = browse(concerts, query({ genreIds: [electronic.id] }), { now })

    expect(shownArtistNames(result)).toEqual(['Fever Ray', 'Robyn'])
  })

  describe('grouping', () => {
    const robyn = buildArtist({ name: 'Robyn' })
    const feverRay = buildArtist({ name: 'Fever Ray' })
    const robynTomorrow = concertOn(robyn, 1)
    const robynNextWeek = concertOn(robyn, 7)
    const feverRayNextWeek = concertOn(feverRay, 7)
    const concerts = [robynNextWeek, feverRayNextWeek, robynTomorrow]

    it('groups by Artist with grouping artist, each Artist\'s Concerts soonest first', () => {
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
          dayStart: day.dayStart,
          concerts: day.concerts.map((entry) => entry.concert.id),
        })),
      ).toEqual([
        { dayStart: '2030-05-02T00:00:00.000Z', concerts: [robynTomorrow.id] },
        {
          dayStart: '2030-05-08T00:00:00.000Z',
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
})
