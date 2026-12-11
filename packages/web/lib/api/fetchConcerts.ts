import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type { Concert, ConcertFilters } from '@fanout/shared'
import { ConcertResponse } from '@fanout/shared'

export const fetchConcerts = async (
  filters: ConcertFilters = {},
): Promise<Concert[]> => {
  'use cache'
  cacheLife('minutes')
  cacheTag('concerts')

  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    // Left out, a filter keeps every Concert; `null` means the same.
    if (value != null) params.set(key, value)
  })

  return (
    await fetchFromApi({
      path: '/concerts',
      query: params.toString(),
      schema: ConcertResponse,
      empty: { concerts: [] },
    })
  ).concerts
}
