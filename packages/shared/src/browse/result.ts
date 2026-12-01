import type { Artist, Concert } from '../concert.ts'
import type { DateSpan, IsoDatetime } from '../iso-date.ts'

/**
 * One concert as the page renders it. Per-concert render facts (near you, ...)
 * are added here as fields, so components never derive them.
 */
export interface ConcertEntry {
  concert: Concert
  /** In the visitor's selected city. Always `false` when no city is selected. */
  near: boolean
}

/** One artist column: the artist and its shown concerts, soonest first. Never empty. */
export interface ArtistGroup {
  artist: Artist
  summary: ShownConcertsSummary
  concerts: ConcertEntry[]
  /**
   * A city is selected and none of the artist's shown concerts are near it; they are all
   * shown quieter. With "only concerts near me" on, they are its `nearestConcerts`.
   */
  noConcertsNear: boolean
}

/** Facts for the summary line of an artist's shown concerts. */
export interface ShownConcertsSummary {
  concertCount: number
  cityCount: number
  /** Start times of the first and last shown concert. */
  span: DateSpan
}

/** Render-ready output of `browse()`. Discriminated by grouping. */
export type BrowseResult = ArtistGroupedResult | DateGroupedResult

/**
 * Where the shown artists come from: the visitor's own (`'yours'`), or popular artists
 * standing in because they haven't picked any yet (`'popular'`).
 */
export type ArtistSource = 'yours' | 'popular'

export interface ArtistGroupedResult {
  grouping: 'artist'
  source: ArtistSource
  artists: ArtistGroup[]
  /** Start times of the first and last shown concert, or `null` when nothing is shown. */
  span: DateSpan | null
  /** Why nothing is shown, or `null` when there are concerts to show. */
  empty: EmptyReason | null
}

/** The same shown concerts as by artist, under Day headings in date order. */
export interface DateGroupedResult {
  grouping: 'date'
  source: ArtistSource
  days: DayGroup[]
  /** Start times of the first and last shown concert, or `null` when nothing is shown. */
  span: DateSpan | null
  /** Why nothing is shown, or `null` when there are concerts to show. */
  empty: EmptyReason | null
}

/** One Day heading and its concerts, in the by-artist result's artist order. */
export interface DayGroup {
  dayStart: IsoDatetime
  concerts: ConcertEntry[]
}

/**
 * Why a result has no concerts:
 * - `'no-artists'`: filters are not the cause. There are no upcoming concerts at all
 *   for the artists in question: Your Artists, or, with none picked, any artist.
 * - `'filters-too-narrow'`: there are upcoming concerts, but the filters exclude them
 *   all (whether the artists are the visitor's own or popular stand-ins).
 */
export type EmptyReason = 'no-artists' | 'filters-too-narrow'
