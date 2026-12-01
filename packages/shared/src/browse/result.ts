import type { Artist, Concert } from '../concert.ts'
import type { DateSpan, IsoDatetime } from '../iso-date.ts'

/**
 * One date as the page renders it. Per-date render facts (near you, ...)
 * are added here as fields, so components never derive them.
 */
export interface DateEntry {
  concert: Concert
  /** In the visitor's selected city. Always `false` when no city is selected. */
  near: boolean
}

/** One artist column: the artist and its shown dates in date order. Never empty. */
export interface ArtistGroup {
  artist: Artist
  summary: TourSummary
  dates: DateEntry[]
  /**
   * A city is selected and none of the artist's shown dates are near it; they are all
   * shown quieter. With "only dates near me" on, they are its `nearestDates`.
   */
  noDatesNear: boolean
}

/** Facts for an artist's tour summary line, over its shown dates. */
export interface TourSummary {
  dateCount: number
  cityCount: number
  /** First and last shown date. */
  span: DateSpan
}

/** Render-ready output of `browse()`. Discriminated by grouping. */
export type BrowseResult = ArtistGroupedResult | DateGroupedResult

/**
 * Where the shown artists come from: the visitor's own (`'yours'`), or popular artists
 * standing in because they haven't chosen any yet (`'popular'`).
 */
export type ArtistSource = 'yours' | 'popular'

export interface ArtistGroupedResult {
  grouping: 'artist'
  source: ArtistSource
  artists: ArtistGroup[]
  /** First and last shown date, or `null` when nothing is shown. */
  span: DateSpan | null
  /** Why nothing is shown, or `null` when there are dates to show. */
  empty: EmptyReason | null
}

/** The same shown dates as by artist, under day headings in date order. */
export interface DateGroupedResult {
  grouping: 'date'
  source: ArtistSource
  days: DayGroup[]
  /** First and last shown date, or `null` when nothing is shown. */
  span: DateSpan | null
  /** Why nothing is shown, or `null` when there are dates to show. */
  empty: EmptyReason | null
}

/** One day heading and its dates, in the by-artist result's artist order. */
export interface DayGroup {
  dayStart: IsoDatetime
  dates: DateEntry[]
}

/**
 * Why a result has no dates:
 * - `'no-artists'`: filters are not the cause. There are no upcoming dates at all for
 *   the artists in question: the visitor's chosen artists, or, with none chosen, any artist.
 * - `'filters-too-narrow'`: there are upcoming dates, but the filters exclude them
 *   all (whether the artists are the visitor's own or popular stand-ins).
 */
export type EmptyReason = 'no-artists' | 'filters-too-narrow'
