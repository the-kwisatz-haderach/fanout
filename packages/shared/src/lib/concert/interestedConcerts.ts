/**
 * The Concerts a visitor is Interested in: their shortlist, as concert ids in the order
 * they added them.
 */

/** Adds `concertId` if it isn't on the list yet, otherwise removes it. Returns a new list. */
export function toggleInterestedConcert(interestedIds: readonly string[], concertId: string): string[] {
  return interestedIds.includes(concertId)
    ? interestedIds.filter((id) => id !== concertId)
    : [...interestedIds, concertId]
}
