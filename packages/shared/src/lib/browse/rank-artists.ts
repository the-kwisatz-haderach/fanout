import type { ArtistGroup } from './result.ts'

/**
 * Orders artist columns so the most reachable artists lead:
 * 1. artists with the most concerts near you first (none near ranks last);
 * 2. ties broken by artist name.
 */
export function rankArtists(groups: readonly ArtistGroup[]): ArtistGroup[] {
  return groups
    .map((group) => ({ group, nearConcerts: nearConcertCount(group) }))
    .sort(
      (a, b) =>
        b.nearConcerts - a.nearConcerts ||
        a.group.artist.name.localeCompare(b.group.artist.name, 'en'),
    )
    .map(({ group }) => group)
}

function nearConcertCount(group: ArtistGroup): number {
  return group.concerts.filter((entry) => entry.near).length
}
