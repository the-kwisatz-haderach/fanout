import * as z from 'zod'

import { DEFAULT_DATE_RANGE_ID, DateRangeId } from '../date-range.ts'
import type { IsoDatetime } from '../iso-date.ts'

export const Grouping = z.enum(['band', 'date'])
export type Grouping = z.infer<typeof Grouping>

/** What the visitor asked to see. `browse()` applies every field. */
export const BrowseQuery = z.object({
  /** The visitor's bands, in the order they chose them. One column per known band. */
  bandIds: z.array(z.string()),
  /** Only show bands in any of these genres. Empty means all genres. */
  genreIds: z.array(z.string()),
  /** The visitor's city; dates there are "near you". `null` is any city. */
  cityId: z.string().nullable(),
  /** Window of upcoming dates to show, counted from the day of `BrowseContext.now`. */
  dateRangeId: DateRangeId,
  /** Hide dates that aren't near you. Ignored when no city is selected. */
  nearMeOnly: z.boolean(),
  /** Keep only dates where a going fan shares your bands. */
  fansLikeMeOnly: z.boolean(),
  /** Columns by band, or day headings by date. */
  grouping: Grouping,
  /** Only show dates at this venue (chosen from the top-bar search). `null` is any venue. */
  venueId: z.string().nullable(),
})
export type BrowseQuery = z.infer<typeof BrowseQuery>

export const DEFAULT_BROWSE_QUERY: BrowseQuery = {
  bandIds: [],
  genreIds: [],
  cityId: null,
  dateRangeId: DEFAULT_DATE_RANGE_ID,
  nearMeOnly: false,
  fansLikeMeOnly: false,
  grouping: 'band',
  venueId: null,
}

/** Facts about the moment of browsing that aren't the visitor's choice. */
export interface BrowseContext {
  /** Shows on days before this one are past. */
  now: IsoDatetime
}
