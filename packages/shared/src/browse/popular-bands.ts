import type { Artist, Concert } from '../concert.ts'

/** How many popular bands stand in for the visitor's own before they choose any. */
export const POPULAR_BAND_COUNT = 6

/**
 * The bands with the most dates among the given concerts, most first; ties break by
 * band name. At most `POPULAR_BAND_COUNT`.
 */
export function popularBands(concerts: readonly Concert[]): Artist[] {
  const dates = new Map<string, { band: Artist; count: number }>()
  for (const concert of concerts) {
    const entry = dates.get(concert.artist.id) ?? {
      band: concert.artist,
      count: 0,
    }
    entry.count += 1
    dates.set(concert.artist.id, entry)
  }
  return [...dates.values()]
    .sort((a, b) => b.count - a.count || a.band.name.localeCompare(b.band.name))
    .slice(0, POPULAR_BAND_COUNT)
    .map((entry) => entry.band)
}
