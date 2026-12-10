import {
  bySoonest,
  concertDay,
  type Artist,
  type Concert,
} from '../concert/index.ts'
import { hasNoConcertsNear, isNear } from './near-me.ts'
import type { BrowseQuery } from './query.ts'
import type {
  ArtistGroup,
  ConcertEntry,
  ShownConcertsSummary,
} from './result.ts'

/**
 * One group per artist, in the given artist order, each with its concerts soonest first.
 * An artist with no shown concerts gets no group: the page never shows an empty column.
 */
export function groupByArtist(
  artists: readonly Artist[],
  concerts: readonly Concert[],
  query: BrowseQuery,
): ArtistGroup[] {
  return artists.flatMap((artist) => {
    const artistConcerts = concerts
      .filter((concert) => concert.artist.id === artist.id)
      .sort(bySoonest)
    const first = artistConcerts[0]
    const last = artistConcerts.at(-1)
    if (first === undefined || last === undefined) return []
    const entries: ConcertEntry[] = artistConcerts.map((concert) => ({
      concert,
      near: isNear(concert, query),
    }))
    const summary: ShownConcertsSummary = {
      concertCount: entries.length,
      cityCount: new Set(artistConcerts.map((concert) => concert.venue.city.id))
        .size,
      span: { first: concertDay(first), last: concertDay(last) },
    }
    return [
      {
        artist,
        summary,
        concerts: entries,
        noConcertsNear: hasNoConcertsNear(entries, query),
      },
    ]
  })
}
