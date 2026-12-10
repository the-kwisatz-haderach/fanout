import * as z from 'zod'

import { DEFAULT_DATE_RANGE_ID, DateRangeId } from '../time/date-range.ts'
import type { IsoDatetime } from '../time/iso-date.ts'

export const Grouping = z.enum(['artist', 'date'])
export type Grouping = z.infer<typeof Grouping>

export const BrowseQuery = z.object({
  /** Your Artists, in the order the visitor picked them. One column per known artist. */
  artistIds: z.array(z.uuid()),
  /** Only show artists in any of these genres. Empty means all genres. */
  genreIds: z.array(z.uuid()),
  /** The visitor's city; concerts there are "near you". `null` is any city. */
  cityId: z.uuid().nullable(),
  /** Window of upcoming Days to show, counted from today where each Venue is. */
  dateRangeId: DateRangeId,
  /** Hide concerts that aren't near you. Ignored when no city is selected. */
  nearMeOnly: z.stringbool(),
  /** Columns by artist, or day headings by date. */
  grouping: Grouping,
  /** Only show concerts at this venue (chosen from the top-bar search). `null` is any venue. */
  venueId: z.uuid().nullable(),
})

export type BrowseQuery = z.infer<typeof BrowseQuery>

export const DEFAULT_BROWSE_QUERY: BrowseQuery = {
  cityId: null,
  venueId: null,
  artistIds: [],
  genreIds: [],
  dateRangeId: DEFAULT_DATE_RANGE_ID,
  nearMeOnly: false,
  grouping: 'artist',
}

export const BrowseQueryParams = z.object({
  artistIds: BrowseQuery.shape.artistIds.catch(DEFAULT_BROWSE_QUERY.artistIds),
  genreIds: BrowseQuery.shape.genreIds.catch(DEFAULT_BROWSE_QUERY.genreIds),
  cityId: BrowseQuery.shape.cityId.catch(DEFAULT_BROWSE_QUERY.cityId),
  dateRangeId: BrowseQuery.shape.dateRangeId.catch(
    DEFAULT_BROWSE_QUERY.dateRangeId,
  ),
  nearMeOnly: BrowseQuery.shape.nearMeOnly.catch(
    DEFAULT_BROWSE_QUERY.nearMeOnly,
  ),
  grouping: BrowseQuery.shape.grouping.catch(DEFAULT_BROWSE_QUERY.grouping),
  venueId: BrowseQuery.shape.venueId.catch(DEFAULT_BROWSE_QUERY.venueId),
})

export interface BrowseContext {
  now: IsoDatetime
}
