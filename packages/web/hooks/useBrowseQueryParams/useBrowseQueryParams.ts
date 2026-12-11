import type { BrowseQuery } from '@fanout/shared'
import { DEFAULT_BROWSE_QUERY } from '@fanout/shared'
import { useSearchParams } from 'next/navigation'
import { BrowseQueryParams } from '../../../shared/src/lib/browse/query'

export const useBrowseQueryParams = (): BrowseQuery => {
  const searchParams = useSearchParams()
  const paramObject = {
    artistIds: searchParams.getAll('artistIds'),
    genreIds: searchParams.getAll('genreIds'),
    cityId: searchParams.get('cityId'),
    dateRangeId: searchParams.get('dateRangeId'),
    grouping: searchParams.get('grouping'),
    nearMeOnly: searchParams.get('nearMeOnly'),
    venueId: searchParams.get('venueId'),
  }
  const parsed = BrowseQueryParams.partial().parse(paramObject)
  return { ...DEFAULT_BROWSE_QUERY, ...parsed }
}
