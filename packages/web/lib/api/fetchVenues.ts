import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type { Venue } from '@fanout/shared'
import { VenueResponse } from '@fanout/shared'

export const fetchVenues = async (): Promise<Venue[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('venues')
  return (
    await fetchFromApi({
      path: '/venues',
      schema: VenueResponse,
      empty: { venues: [] },
    })
  ).venues
}
