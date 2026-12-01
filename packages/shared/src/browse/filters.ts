import type { Artist, Concert } from '../concert.ts'
import { DATE_RANGES } from '../date-range.ts'
import { addDays, compareDatetimes, startOfDay } from '../iso-date.ts'
import type { BrowseContext, BrowseQuery } from './query.ts'

/** Decides whether one concert is shown for a query. */
export type ConcertFilter = (
  concert: Concert,
  query: BrowseQuery,
  context: BrowseContext,
) => boolean

const isFollowedArtist: ConcertFilter = (concert, query) =>
  query.artistIds.includes(concert.artist.id)

/** Whether an artist plays any of the chosen genres. No chosen genres means every artist. */
export function isInChosenGenres(artist: Artist, query: BrowseQuery): boolean {
  return (
    query.genreIds.length === 0 ||
    artist.genres.some((genre) => query.genreIds.includes(genre.id))
  )
}

const isInGenres: ConcertFilter = (concert, query) =>
  isInChosenGenres(concert.artist, query)

/** Upcoming dates in the chosen window: from the start of today, for the range's number of days. */
const isInDateRange: ConcertFilter = (concert, query, { now }) => {
  const range = DATE_RANGES.find((r) => r.id === query.dateRangeId)
  const firstDay = startOfDay(now)
  return (
    compareDatetimes(concert.date, firstDay) >= 0 &&
    (range === undefined ||
      compareDatetimes(concert.date, addDays(firstDay, range.days)) < 0)
  )
}

/** At the chosen venue; no chosen venue means every venue. */
const isAtVenue: ConcertFilter = (concert, query) =>
  query.venueId === null || concert.venue.id === query.venueId

/** Every filter a concert must pass to be shown. Add one entry per filter. */
const FILTERS: readonly ConcertFilter[] = [
  isFollowedArtist,
  isInGenres,
  isInDateRange,
  isAtVenue,
]

export function matchesQuery(
  concert: Concert,
  query: BrowseQuery,
  context: BrowseContext,
): boolean {
  return FILTERS.every((filter) => filter(concert, query, context))
}
