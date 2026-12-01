import { SAMPLE_BAND_SPECS, SAMPLE_GENRES, SAMPLE_VENUES } from '@/sample-data'
import { BrowseClient } from './browse-client'
import { fetchConcerts } from '@/lib/api'

const ALL_BANDS = SAMPLE_BAND_SPECS.map((spec) => spec.band)

export async function BrowseResults() {
  const { concerts } = await fetchConcerts()
  const now = new Date().toISOString()

  return (
    <BrowseClient
      concerts={concerts}
      bands={ALL_BANDS}
      genres={Object.values(SAMPLE_GENRES)}
      venues={SAMPLE_VENUES}
      now={now}
    />
  )
}
