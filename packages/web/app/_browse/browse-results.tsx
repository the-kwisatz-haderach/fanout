import { BrowseClient } from './browse-client'
import {
  fetchArtists,
  fetchCities,
  fetchConcerts,
  fetchGenres,
  fetchVenues,
} from '@/lib/api'

export async function BrowseResults() {
  const [{ concerts }, artists, genres, venues, cities] = await Promise.all([
    fetchConcerts(),
    fetchArtists(),
    fetchGenres(),
    fetchVenues(),
    fetchCities(),
  ])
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
