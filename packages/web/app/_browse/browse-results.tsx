import { connection } from 'next/server'
import {
  SAMPLE_BAND_SPECS,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
  sampleConcerts,
} from '@/sample-data'
import { BrowseClient } from './browse-client'
import { Concert } from '@fanout/shared'

const ALL_BANDS = SAMPLE_BAND_SPECS.map((spec) => spec.band)

interface Props {
  concerts: Concert[]
}

export async function BrowseResults({ concerts }: Props) {
  await connection()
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
