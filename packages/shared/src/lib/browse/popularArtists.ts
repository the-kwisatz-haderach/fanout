import type { Artist, Concert } from '../concert/model.ts'

/** How many popular artists stand in for the visitor's own before they pick any. */
export const POPULAR_ARTIST_COUNT = 6

/**
 * The artists with the most concerts among the given concerts, most first; ties break by
 * artist name. At most `POPULAR_ARTIST_COUNT`.
 */
export function popularArtists(concerts: readonly Concert[]): Artist[] {
  const counts = new Map<string, { artist: Artist; count: number }>()
  for (const concert of concerts) {
    const entry = counts.get(concert.artist.id) ?? {
      artist: concert.artist,
      count: 0,
    }
    entry.count += 1
    counts.set(concert.artist.id, entry)
  }
  return [...counts.values()]
    .sort(
      (a, b) => b.count - a.count || a.artist.name.localeCompare(b.artist.name),
    )
    .slice(0, POPULAR_ARTIST_COUNT)
    .map((entry) => entry.artist)
}
