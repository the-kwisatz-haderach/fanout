import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type { Genre } from '@fanout/shared'
import { GenreResponse } from '@fanout/shared'

export const fetchGenres = async (): Promise<Genre[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('genres')
  return (
    await fetchFromApi({
      path: '/genres',
      schema: GenreResponse,
      empty: { genres: [] },
    })
  ).genres
}
