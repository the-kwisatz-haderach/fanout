import { bySoonest, type Concert } from '../concert/index.ts'
import type { BrowseQuery } from './query.ts'
import type { ConcertEntry } from './result.ts'

/**
 * Whether a concert is near the visitor. For the prototype, near means in the selected
 * city; how far "near" reaches is an open product decision. No city, nothing is near.
 */
export function isNear(concert: Concert, query: BrowseQuery): boolean {
  return query.cityId !== null && concert.venue.city.id === query.cityId
}

/** A city is selected and none of an artist's concerts in view are in it. */
export function hasNoConcertsNear(
  entries: readonly ConcertEntry[],
  query: BrowseQuery,
): boolean {
  return query.cityId !== null && !entries.some((entry) => entry.near)
}

/**
 * Whether "only concerts near me" changes anything: it is on and a city is selected.
 * Without a city nothing is near, so the toggle is ignored.
 */
export function nearMeApplies(
  query: Pick<BrowseQuery, 'nearMeOnly' | 'cityId'>,
): boolean {
  return query.nearMeOnly && query.cityId !== null
}

/** How many concerts stand in as an artist's nearest when none are near. */
export const NEAREST_CONCERT_COUNT = 3

/**
 * An artist's "nearest concerts", shown when none of its concerts are near you: its
 * soonest `NEAREST_CONCERT_COUNT` concerts.
 *
 * OPEN PRODUCT DECISION: there is no distance data yet, so "nearest" cannot mean
 * closest on a map. Soonest is the prototype's stand-in; replace this rule (and only
 * this rule) once how far "near" reaches is decided.
 */
export function nearestConcerts(artistConcerts: readonly Concert[]): Concert[] {
  return [...artistConcerts].sort(bySoonest).slice(0, NEAREST_CONCERT_COUNT)
}

/**
 * With "only concerts near me" applying, keeps each artist's near concerts. An artist with none
 * keeps its `nearestConcerts` instead, so its column can say so and still show where
 * it plays. Otherwise every concert is kept.
 */
export function keepNearMe(
  concerts: readonly Concert[],
  query: BrowseQuery,
): Concert[] {
  if (!nearMeApplies(query)) return [...concerts]
  const byArtist = new Map<string, Concert[]>()
  for (const concert of concerts) {
    byArtist.set(concert.artist.id, [
      ...(byArtist.get(concert.artist.id) ?? []),
      concert,
    ])
  }
  const kept = new Set<Concert>()
  for (const artistConcerts of byArtist.values()) {
    const near = artistConcerts.filter((concert) => isNear(concert, query))
    for (const concert of near.length > 0
      ? near
      : nearestConcerts(artistConcerts))
      kept.add(concert)
  }
  return concerts.filter((concert) => kept.has(concert))
}
