import type { Artist, Concert } from '../concert.ts'
import { compareDatetimes, dateSpan, startOfDay } from '../iso-date.ts'
import { isInChosenGenres, matchesQuery } from './filters.ts'
import { groupByArtist } from './group-by-artist.ts'
import { groupByDate } from './group-by-date.ts'
import { keepNearMe } from './near-me.ts'
import { popularArtists } from './popular-artists.ts'
import { rankArtists } from './rank-artists.ts'
import type { BrowseContext, BrowseQuery } from './query.ts'
import type { ArtistSource, BrowseResult, EmptyReason } from './result.ts'

/**
 * The page's only source of browse behaviour: takes every concert and the visitor's
 * query, returns a render-ready result. Pure: no React, no browser APIs, no input
 * mutation.
 */
export function browse(
  concerts: readonly Concert[],
  query: BrowseQuery,
  context: BrowseContext,
): BrowseResult {
  const { source, artists: shownArtists } = artistsToShow(concerts, query, context)
  const shownQuery = { ...query, artistIds: shownArtists.map((artist) => artist.id) }
  const inView = concerts.filter((concert) =>
    matchesQuery(concert, shownQuery, context),
  )
  const shown = keepNearMe(inView, shownQuery)
  const artists = rankArtists(groupByArtist(shownArtists, shown, shownQuery))
  const span = dateSpan(shown.map((concert) => concert.date))
  const empty = shown.length > 0 ? null : emptyReason(concerts, query, context)
  return query.grouping === 'date'
    ? { grouping: 'date', source, days: groupByDate(artists), span, empty }
    : { grouping: 'artist', source, artists, span, empty }
}

/**
 * Your Artists when the visitor has picked any; otherwise the most popular artists
 * among the concerts the rest of the query lets through, so the page is never empty.
 */
function artistsToShow(
  concerts: readonly Concert[],
  query: BrowseQuery,
  context: BrowseContext,
): { source: ArtistSource; artists: Artist[] } {
  if (query.artistIds.length > 0)
    return { source: 'yours', artists: yourArtists(concerts, query) }
  // Every filter except Your Artists: a concert counts if its own artist were one of them.
  const candidates = concerts.filter((concert) =>
    matchesQuery(concert, { ...query, artistIds: [concert.artist.id] }, context),
  )
  return { source: 'popular', artists: popularArtists(candidates) }
}

/**
 * Why nothing is shown. Filters are the cause unless the artists in question (the
 * visitor's own, or with none picked, every artist) have no upcoming concerts at all.
 */
function emptyReason(
  concerts: readonly Concert[],
  query: BrowseQuery,
  { now }: BrowseContext,
): EmptyReason {
  const inQuestion = (concert: Concert) =>
    query.artistIds.length === 0 || query.artistIds.includes(concert.artist.id)
  const firstDay = startOfDay(now)
  const hasUpcoming = concerts.some(
    (concert) =>
      inQuestion(concert) && compareDatetimes(concert.date, firstDay) >= 0,
  )
  return hasUpcoming ? 'filters-too-narrow' : 'no-artists'
}

/** Your Artists: the query's artists that appear in the data and pass the genre filter. */
function yourArtists(
  concerts: readonly Concert[],
  query: BrowseQuery,
): Artist[] {
  const known = new Map(
    concerts.map((concert) => [concert.artist.id, concert.artist]),
  )
  return query.artistIds
    .flatMap((id) => known.get(id) ?? [])
    .filter((artist) => isInChosenGenres(artist, query))
}
