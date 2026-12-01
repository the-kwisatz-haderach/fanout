import { SAMPLE_ARTIST_SPECS, SAMPLE_GENRES, SAMPLE_VENUES } from '@/sample-data'
import { BrowseClient } from './browse-client'
import { fetchConcerts } from '@/lib/api'

const ALL_ARTISTS = SAMPLE_ARTIST_SPECS.map((spec) => spec.artist)

export async function BrowseResults() {
  const { concerts } = await fetchConcerts()
  const now = new Date().toISOString()

  return (
    <BrowseClient
      concerts={concerts}
      artists={ALL_ARTISTS}
      genres={Object.values(SAMPLE_GENRES)}
      venues={SAMPLE_VENUES}
      now={now}
    />
  )
}
