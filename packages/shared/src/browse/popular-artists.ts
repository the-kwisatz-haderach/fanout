import type { Artist, Concert } from '../concert.ts'

/** How many popular artists stand in for the visitor's own before they choose any. */
export const POPULAR_ARTIST_COUNT = 6

/**
 * The artists with the most dates among the given concerts, most first; ties break by
 * artist name. At most `POPULAR_ARTIST_COUNT`.
 */
export function popularArtists(concerts: readonly Concert[]): Artist[] {
  const dates = new Map<string, { artist: Artist; count: number }>()
  for (const concert of concerts) {
    const entry = dates.get(concert.artist.id) ?? {
      artist: concert.artist,
      count: 0,
    }
    entry.count += 1
    dates.set(concert.artist.id, entry)
  }
  return [...dates.values()]
    .sort((a, b) => b.count - a.count || a.artist.name.localeCompare(b.artist.name))
    .slice(0, POPULAR_ARTIST_COUNT)
    .map((entry) => entry.artist)
}
