import type * as z from 'zod'

import { BrowseQuery } from '../browse/query.ts'
import type { Concert } from './model.ts'

/**
 * The part of a BrowseQuery that `GET /concerts` narrows Concerts by. A filter left out, or
 * `null`, keeps every Concert. Parsing drops the rest of the BrowseQuery, which only the web uses.
 */
export const ConcertFilters = BrowseQuery.pick({ cityId: true }).partial()
export type ConcertFilters = z.infer<typeof ConcertFilters>

type FilterMatchers = {
  [K in keyof ConcertFilters]-?: (
    concert: Concert,
    value: NonNullable<ConcertFilters[K]>,
  ) => boolean
}

// Keyed by every filter, so adding one to ConcertFilters fails to compile until it has a matcher.
const MATCHERS: FilterMatchers = {
  cityId: (concert, cityId) => concert.venue.city.id === cityId,
}

function matchesFilter<K extends keyof ConcertFilters>(
  concert: Concert,
  key: K,
  value: ConcertFilters[K],
): boolean {
  return value == null || MATCHERS[key](concert, value)
}

/**
 * Whether a Concert passes every filter, done in memory. The api does the same in its query;
 * stand-ins for the api use this to answer the same way.
 */
export function matchesConcertFilters(
  concert: Concert,
  filters: ConcertFilters,
): boolean {
  return (Object.keys(MATCHERS) as (keyof ConcertFilters)[]).every((key) =>
    matchesFilter(concert, key, filters[key]),
  )
}
