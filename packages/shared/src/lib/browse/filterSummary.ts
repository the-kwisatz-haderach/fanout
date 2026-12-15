import type { Genre, Venue } from '../concert/model.ts'
import { findById } from '../../utils/findById.ts'
import { plural } from '../../utils/plural.ts'
import { nearMeApplies } from './nearMe.ts'
import type { BrowseQuery } from './query.ts'

/**
 * Short phrases for the filter panel's controls as they stand (for the collapsed
 * filter bar on phones): your artists, genres, the chosen venue, then any toggles that
 * change what is shown. "Near me" only counts when it applies (`nearMeApplies`).
 */
export function filterSummary(
  query: BrowseQuery,
  names: { genres: readonly Genre[]; venues: readonly Venue[] },
): string[] {
  const count = query.artistIds.length
  const parts = [count === 0 ? 'No artists yet' : plural(count, 'artist')]

  const chosenGenres = names.genres.filter((genre) =>
    query.genreIds.includes(genre.id),
  )
  parts.push(
    chosenGenres.length === 0
      ? 'All genres'
      : chosenGenres.map((genre) => genre.name).join(', '),
  )

  const venue = findById(names.venues, query.venueId)
  if (venue) parts.push(`At ${venue.name}`)

  if (nearMeApplies(query)) parts.push('Near me')
  return parts
}

/**
 * How many of the filter panel's filters narrow what is shown: chosen genres (as one),
 * the chosen venue, and "near me" when it applies. Your Artists are not a filter.
 */
export function activeFilterCount(query: BrowseQuery): number {
  return [
    query.genreIds.length > 0,
    query.venueId !== null,
    nearMeApplies(query),
  ].filter(Boolean).length
}
