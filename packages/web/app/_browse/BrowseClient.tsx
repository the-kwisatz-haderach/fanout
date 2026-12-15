'use client'

import { useMemo, useRef } from 'react'
import {
  browse,
  filterSummary,
  findById,
  type Artist,
  type City,
  type Concert,
  type Genre,
  type IsoDatetime,
  type Venue,
} from '@fanout/shared'
import { ArtistSections } from './ArtistSections'
import { BrowseLayout } from './BrowseLayout'
import { StickyBar } from './StickyBar'
import { DaySections } from './DaySections'
import { EmptyResult } from './EmptyResult'
import { GroupingControl } from './GroupingControl'
import { GenreFilter } from './panel/GenreFilter'
import { NearMeToggle } from './panel/NearMeToggle'
import { VenueFilter } from './panel/VenueFilter'
import { YourArtists } from './panel/YourArtists'
import { PopularHeading } from './PopularHeading'
import { useBrowseQueryParams } from '@/hooks/useBrowseQueryParams'
import { useUpdateQueryParam } from '@/hooks/useUpdateQueryParam'

interface Props {
  concerts: readonly Concert[]
  artists: readonly Artist[]
  genres: readonly Genre[]
  venues: readonly Venue[]
  cities: readonly City[]
  now: IsoDatetime
}

export function BrowseClient({
  concerts,
  artists,
  genres,
  venues,
  cities,
  now,
}: Props) {
  const query = useBrowseQueryParams()
  const { setParam, clearParams } = useUpdateQueryParam()

  const result = useMemo(
    () => browse(concerts, query, { now }),
    [concerts, query, now],
  )

  const resultsRef = useRef<HTMLDivElement>(null)

  return (
    <BrowseLayout
      summary={filterSummary(query, { genres, venues })}
      panel={
        <>
          <YourArtists
            artists={artists}
            yourArtistIds={query.artistIds}
            onChange={(artistIds) => setParam('artistIds', artistIds)}
          />
          <VenueFilter
            venues={venues}
            venueId={query.venueId}
            onClear={() => setParam('venueId', null)}
          />
          <GenreFilter
            genres={genres}
            selected={query.genreIds}
            onChange={(genreIds) => setParam('genreIds', genreIds)}
          />
          <NearMeToggle
            checked={query.nearMeOnly}
            onChange={(nearMeOnly) =>
              setParam('nearMeOnly', String(nearMeOnly))
            }
            noCity={query.cityId === null}
          />
        </>
      }
      results={
        <>
          <StickyBar>
            <GroupingControl
              value={query.grouping}
              onChange={(grouping) => setParam('grouping', grouping)}
            />
          </StickyBar>
          {result.source === 'popular' && <PopularHeading />}
          <div ref={resultsRef}>
            {result.empty ? (
              <EmptyResult
                reason={result.empty}
                source={result.source}
                onClearFilters={clearParams}
              />
            ) : result.grouping === 'date' ? (
              <DaySections days={result.days} />
            ) : (
              <ArtistSections
                artists={result.artists}
                cityName={findById(cities, query.cityId)?.name ?? null}
              />
            )}
          </div>
        </>
      }
    />
  )
}
