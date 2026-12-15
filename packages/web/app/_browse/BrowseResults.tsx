import { BrowseClient } from './BrowseClient'
import {
  fetchArtists,
  fetchCities,
  fetchConcerts,
  fetchGenres,
  fetchVenues,
} from '@/lib/api'
import { ConcertFilters, parseBrowseQueryParams } from '@fanout/shared'
import type { SearchParams } from 'next/dist/server/request/search-params'
import { connection } from 'next/server'

interface Props {
  searchParams?: Promise<SearchParams>
}

export async function BrowseResults({ searchParams }: Props) {
  const browseQuery = parseBrowseQueryParams((await searchParams) ?? {})
  const [concerts, artists, genres, venues, cities] = await Promise.all([
    fetchConcerts(ConcertFilters.parse(browseQuery)),
    fetchArtists(),
    fetchGenres(),
    fetchVenues(),
    fetchCities(),
  ])
  await connection()
  const now = new Date().toISOString()

  return (
    <BrowseClient
      concerts={concerts}
      artists={artists}
      genres={genres}
      venues={venues}
      cities={cities}
      now={now}
    />
  )
}
