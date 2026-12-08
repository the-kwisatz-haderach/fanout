"use client";

import { useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { PrototypeResults, VARIANTS } from "./prototype-stacked-variants";
import { PrototypeSwitcher } from "./prototype-switcher";
import {
  browse,
  filterSummary,
  findById,
  type Artist,
  type BrowseResult,
  type City,
  type Concert,
  type Genre,
  type IsoDatetime,
  type Venue,
} from "@fanout/shared";
import { BrowseLayout } from "./browse-layout";
import { DateRangeBar } from "./date-range-bar";
import { EmptyResult } from "./empty-result";
import { GroupingControl } from "./grouping-control";
import { GenreFilter } from "./panel/genre-filter";
import { NearMeToggle } from "./panel/near-me-toggle";
import { VenueFilter } from "./panel/venue-filter";
import { YourArtists } from "./panel/your-artists";
import { PopularHeading } from "./popular-heading";
import { ResultsPlaceholder } from "./results-placeholder";
import { useBrowseQueryContext } from "./use-browse-query";
import { useDaysInView } from "./use-days-in-view";

/**
 * Reads the visitor's query, runs it through the browse module and renders the
 * panel and results. Holds no browse logic of its own.
 */
export function BrowseClient({
  concerts,
  artists,
  genres,
  venues,
  cities,
  now,
}: {
  concerts: readonly Concert[];
  artists: readonly Artist[];
  genres: readonly Genre[];
  /** Every venue, to name the one chosen from the top-bar search. */
  venues: readonly Venue[];
  /** Every City, to name Your City. */
  cities: readonly City[];
  /** From the server, so date ranges count from the same day. */
  now: IsoDatetime;
}) {
  const {
    query,
    artistsReady,
    setArtistIds,
    setGenreIds,
    setNearMeOnly,
    setGrouping,
    setVenueId,
    clearFilters,
  } = useBrowseQueryContext();
  const result = useMemo(() => browse(concerts, query, { now }), [concerts, query, now]);
  const resultsRef = useRef<HTMLDivElement>(null);
  const inView = useDaysInView(resultsRef, result);

  return (
    <BrowseLayout
      summary={artistsReady ? filterSummary(query, { genres, venues }) : undefined}
      panel={
        <>
          <YourArtists
            artists={artists}
            yourArtistIds={artistsReady ? query.artistIds : null}
            onChange={setArtistIds}
          />
          <VenueFilter venues={venues} venueId={query.venueId} onClear={() => setVenueId(null)} />
          <GenreFilter genres={genres} selected={query.genreIds} onChange={setGenreIds} />
          <NearMeToggle
            checked={query.nearMeOnly}
            onChange={setNearMeOnly}
            noCity={query.cityId === null}
          />
        </>
      }
      results={
        artistsReady ? (
          <>
            {/* With nothing shown there are no rows to observe, so ignore a stale `inView`. */}
            <DateRangeBar span={result.span && (inView ?? result.span)}>
              <GroupingControl value={query.grouping} onChange={setGrouping} />
            </DateRangeBar>
            {result.source === "popular" && <PopularHeading />}
            <div ref={resultsRef}>
              {result.empty ? (
                <EmptyResult
                  reason={result.empty}
                  source={result.source}
                  onClearFilters={clearFilters}
                />
              ) : (
                <Results
                  result={result}
                  cityName={findById(cities, query.cityId)?.name ?? null}
                />
              )}
            </div>
          </>
        ) : (
          // Saved artists are read in the browser; until then, the same skeleton as loading.
          <>
            <DateRangeBar span={undefined} />
            <ResultsPlaceholder />
          </>
        )
      }
    />
  );
}

// PROTOTYPE: variants of the stacked list, switched by `?variant=` (see prototype-stacked-variants.tsx).
function Results({ result, cityName }: { result: BrowseResult; cityName: string | null }) {
  const raw = useSearchParams().get("variant");
  const variant = VARIANTS.find((v) => v.key === raw)?.key ?? "A";
  return (
    <>
      <PrototypeResults variant={variant} result={result} cityName={cityName} />
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </>
  );
}
