import { dayOf, type Day } from '../time/day.ts'
import { compareDatetimes, IsoDatetime } from '../time/iso-date.ts'
import type { Concert, Venue } from './model.ts'

export function venueLabel(venue: Venue): string {
  return `${venue.name}, ${venue.city.name}`
}

/** The Day a Concert starts on, in its Venue's local time. */
export function concertDay(concert: Concert): Day {
  return dayOf(concert.startsAt, concert.venue.city.timezone)
}

/** Today in the Concert's Venue's local time. */
export function todayAtVenue(concert: Concert, now: IsoDatetime): Day {
  return dayOf(now, concert.venue.city.timezone)
}

/** Whether a Concert's Day hasn't passed yet in its Venue's local time. */
export function isUpcoming(concert: Concert, now: IsoDatetime): boolean {
  return concertDay(concert) >= todayAtVenue(concert, now)
}

/**
 * Earliest Day first, then earliest start time. A Concert on a later local Day can start
 * sooner when the Venues are in different timezones; the Day order is what the page shows.
 */
export function bySoonest(a: Concert, b: Concert): number {
  const dayA = concertDay(a)
  const dayB = concertDay(b)
  return (
    (dayA < dayB ? -1 : dayA > dayB ? 1 : 0) ||
    compareDatetimes(a.startsAt, b.startsAt) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  )
}
