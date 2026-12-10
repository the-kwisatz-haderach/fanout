import { fetchArtists, fetchGenres, fetchVenues } from '@/lib/api'
import { Suspense } from 'react'
import { ConnectedTopSearch, TopSearchView } from './TopSearchClient'
import { DEFAULT_BROWSE_QUERY, type SearchCatalog } from '@fanout/shared'

interface Props {
  className?: string
}

const EMPTY_SEARCH_CATALOG: SearchCatalog = {
  artists: [],
  genres: [],
  venues: [],
}

export async function TopSearch({ className }: Props) {
  return (
    <Suspense
      fallback={
        <TopSearchView
          query={DEFAULT_BROWSE_QUERY}
          disabled
          catalog={EMPTY_SEARCH_CATALOG}
        />
      }
    >
      <LoadedTopSearch className={className} />
    </Suspense>
  )
}

export async function LoadedTopSearch({ className }: Props) {
  const [artists, genres, venues] = await Promise.all([
    fetchArtists(),
    fetchGenres(),
    fetchVenues(),
  ])
  return (
    <ConnectedTopSearch
      catalog={{ artists, genres, venues }}
      className={className}
    />
  )
}
