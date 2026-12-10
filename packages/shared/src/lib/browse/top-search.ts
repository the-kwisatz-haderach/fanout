import type { Artist, Genre, Venue } from '../concert/model.ts'
import { searchByName } from './artist-search.ts'
import type { BrowseQuery } from './query.ts'

/** Everything the top-bar search looks through. */
export interface SearchCatalog {
  artists: readonly Artist[]
  genres: readonly Genre[]
  venues: readonly Venue[]
}

/** Top-bar search results, grouped by kind, each kind in match order. */
export interface TopSearchResult {
  artists: Artist[]
  genres: Genre[]
  venues: Venue[]
}

/** Most results of each kind the top-bar search lists. */
const PER_KIND = 5

/**
 * Artists, genres and venues whose name matches the search text, matched like
 * `searchByName`. At most `PER_KIND` of each. Blank text finds nothing.
 */
export function topSearch(
  catalog: SearchCatalog,
  text: string,
): TopSearchResult {
  return {
    artists: searchByName(catalog.artists, text).slice(0, PER_KIND),
    genres: searchByName(catalog.genres, text).slice(0, PER_KIND),
    venues: searchByName(catalog.venues, text).slice(0, PER_KIND),
  }
}

/** One choosable search result. */
export type SearchOption =
  | { kind: 'artist'; item: Artist }
  | { kind: 'genre'; item: Genre }
  | { kind: 'venue'; item: Venue }

/** Search results as one list of options: artists, then genres, then venues. */
export function searchOptions(result: TopSearchResult): SearchOption[] {
  return [
    ...result.artists.map((item) => ({ kind: 'artist', item }) as const),
    ...result.genres.map((item) => ({ kind: 'genre', item }) as const),
    ...result.venues.map((item) => ({ kind: 'venue', item }) as const),
  ]
}

/**
 * What choosing a search option does, for the page to carry out. `label` is shown
 * beside the option beforehand.
 * - `show-artist`: set `artistIds` when `add` (the artist wasn't yours yet), switch to
 *   grouping by artist, and bring the artist's column into view.
 * - `filter-genre`: set `genreIds` (the genre is checked; already-checked stays so).
 * - `filter-venue`: set `venueId`.
 */
export type SearchAction =
  | {
      kind: 'show-artist'
      artist: Artist
      add: boolean
      artistIds: string[]
      label: 'Add' | 'Go to'
    }
  | {
      kind: 'filter-genre'
      genreIds: string[]
      label: 'Filter' | 'Filtered'
      announcement: string
    }
  | {
      kind: 'filter-venue'
      venueId: string
      label: 'Filter' | 'Filtered'
      announcement: string
    }

export function searchAction(
  option: SearchOption,
  query: Pick<BrowseQuery, 'artistIds' | 'genreIds' | 'venueId'>,
): SearchAction {
  switch (option.kind) {
    case 'artist': {
      const add = !query.artistIds.includes(option.item.id)
      return {
        kind: 'show-artist',
        artist: option.item,
        add,
        artistIds: add ? [...query.artistIds, option.item.id] : query.artistIds,
        label: add ? 'Add' : 'Go to',
      }
    }
    case 'genre': {
      const checked = query.genreIds.includes(option.item.id)
      return {
        kind: 'filter-genre',
        genreIds: checked
          ? query.genreIds
          : [...query.genreIds, option.item.id],
        label: checked ? 'Filtered' : 'Filter',
        announcement: `Showing ${option.item.name}.`,
      }
    }
    case 'venue':
      return {
        kind: 'filter-venue',
        venueId: option.item.id,
        label: query.venueId === option.item.id ? 'Filtered' : 'Filter',
        announcement: `Showing concerts at ${option.item.name}.`,
      }
  }
}

/**
 * What screen readers hear after a `show-artist` action: whether the artist was added,
 * and whether its column is `shown` or hidden by the visitor's filters.
 */
export function artistShownAnnouncement(
  action: Extract<SearchAction, { kind: 'show-artist' }>,
  shown: boolean,
): string {
  const name = action.artist.name
  const added = action.add ? `Added ${name}. ` : ''
  return `${added}${shown ? `Showing ${name}.` : `${name} is hidden by your filters.`}`
}
