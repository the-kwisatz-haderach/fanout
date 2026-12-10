import type { Artist, Concert } from '../concert/model.ts'
import { DATE_RANGES } from '../time/date-range.ts'
import { concertDay, todayAtVenue } from '../concert/index.ts'
import { daysAfter } from '../time/day.ts'
import type { BrowseContext, BrowseQuery } from './query.ts'

/** Decides whether one concert is shown for a query. */
export type ConcertFilter = (
  concert: Concert,
  query: BrowseQuery,
  context: BrowseContext,
) => boolean

const isYourArtist: ConcertFilter = (concert, query) =>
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

/** Concerts whose Day is within the Date Range, counted from today where the Venue is. */
const isInDateRange: ConcertFilter = (concert, query, { now }) => {
  const range = DATE_RANGES.find((r) => r.id === query.dateRangeId)
  const today = todayAtVenue(concert, now)
  const day = concertDay(concert)
  return (
    day >= today && (range === undefined || day < daysAfter(today, range.days))
  )
}

/** At the chosen venue; no chosen venue means every venue. */
const isAtVenue: ConcertFilter = (concert, query) =>
  query.venueId === null || concert.venue.id === query.venueId

/** Every filter a concert must pass to be shown. Add one entry per filter. */
const FILTERS: readonly ConcertFilter[] = [
  isYourArtist,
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
