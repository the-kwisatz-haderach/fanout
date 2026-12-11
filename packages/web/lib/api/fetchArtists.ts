import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type { Artist } from '@fanout/shared'
import { ArtistResponse } from '@fanout/shared'

export const fetchArtists = async (): Promise<Artist[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('artists')
  return (
    await fetchFromApi({
      path: '/artists',
      schema: ArtistResponse,
      empty: { artists: [] },
    })
  ).artists
}
