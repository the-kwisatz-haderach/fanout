import * as z from 'zod'

import { DEFAULT_DATE_RANGE_ID, DateRangeId } from '../time/dateRange.ts'
import type { IsoDatetime } from '../time/isoDate.ts'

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

/** URL search params as Next gives them: a param that appears once is a string, one that repeats a list. */
export type BrowseSearchParams = Partial<
  Record<string, string | readonly string[] | undefined>
>

const LIST_FIELDS = new Set<keyof BrowseQuery>(['artistIds', 'genreIds'])

/**
 * The BrowseQuery a URL asks for, read the same way on the server and in the browser.
 * Each field falls back to its default on its own, so one bad param keeps the rest.
 */
export function parseBrowseQueryParams(
  params: BrowseSearchParams,
): BrowseQuery {
  const fields = Object.fromEntries(
    Object.keys(BrowseQueryParams.shape).map((key) => {
      const value = params[key]
      const values = value === undefined ? [] : [value].flat()
      return [
        key,
        LIST_FIELDS.has(key as keyof BrowseQuery) ? values : values[0],
      ]
    }),
  )
  return BrowseQueryParams.parse(fields)
}

export interface BrowseContext {
  now: IsoDatetime
}
