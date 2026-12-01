import * as z from 'zod'

import { DEFAULT_DATE_RANGE_ID, DateRangeId } from '../date-range.ts'
import type { IsoDatetime } from '../iso-date.ts'

export const Grouping = z.enum(['artist', 'date'])
export type Grouping = z.infer<typeof Grouping>

/** What the visitor asked to see. `browse()` applies every field. */
export const BrowseQuery = z.object({
  /** Your Artists, in the order the visitor picked them. One column per known artist. */
  artistIds: z.array(z.string()),
  /** Only show artists in any of these genres. Empty means all genres. */
  genreIds: z.array(z.string()),
  /** The visitor's city; concerts there are "near you". `null` is any city. */
  cityId: z.string().nullable(),
  /** Window of upcoming Days to show, counted from today where each Venue is. */
  dateRangeId: DateRangeId,
  /** Hide concerts that aren't near you. Ignored when no city is selected. */
  nearMeOnly: z.boolean(),
  /** Columns by artist, or day headings by date. */
  grouping: Grouping,
  /** Only show concerts at this venue (chosen from the top-bar search). `null` is any venue. */
  venueId: z.string().nullable(),
})
export type BrowseQuery = z.infer<typeof BrowseQuery>

export const DEFAULT_BROWSE_QUERY: BrowseQuery = {
  artistIds: [],
  genreIds: [],
  cityId: null,
  dateRangeId: DEFAULT_DATE_RANGE_ID,
  nearMeOnly: false,
  grouping: 'artist',
  venueId: null,
}

/** Facts about the moment of browsing that aren't the visitor's choice. */
export interface BrowseContext {
  /** Concerts on Days before this one, where their Venue is, are past. */
  now: IsoDatetime
}
