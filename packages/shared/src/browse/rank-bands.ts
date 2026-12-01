import type { BandGroup } from './result.ts'

/**
 * Orders band columns so the most reachable bands lead:
 * 1. bands with the most dates near you first (none near ranks last);
 * 2. ties broken by band name.
 */
export function rankBands(groups: readonly BandGroup[]): BandGroup[] {
  return groups
    .map((group) => ({ group, nearDates: nearDateCount(group) }))
    .sort(
      (a, b) =>
        b.nearDates - a.nearDates ||
        a.group.band.name.localeCompare(b.group.band.name, 'en'),
    )
    .map(({ group }) => group)
}

function nearDateCount(group: BandGroup): number {
  return group.dates.filter((entry) => entry.near).length
}
