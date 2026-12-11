import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type { City } from '@fanout/shared'
import { CityResponse } from '@fanout/shared'

export const fetchCities = async (): Promise<City[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('cities')
  return (
    await fetchFromApi({
      path: '/cities',
      schema: CityResponse,
      empty: { cities: [] },
    })
  ).cities
}
