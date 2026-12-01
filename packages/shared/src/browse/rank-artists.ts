import type { ArtistGroup } from './result.ts'

/**
 * Orders artist columns so the most reachable artists lead:
 * 1. artists with the most dates near you first (none near ranks last);
 * 2. ties broken by artist name.
 */
export function rankArtists(groups: readonly ArtistGroup[]): ArtistGroup[] {
  return groups
    .map((group) => ({ group, nearDates: nearDateCount(group) }))
    .sort(
      (a, b) =>
        b.nearDates - a.nearDates ||
        a.group.artist.name.localeCompare(b.group.artist.name, 'en'),
    )
    .map(({ group }) => group)
}

function nearDateCount(group: ArtistGroup): number {
  return group.dates.filter((entry) => entry.near).length
}
