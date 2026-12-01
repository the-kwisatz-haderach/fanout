import * as z from 'zod'

import { dayOf, Timezone, type Day } from './day.ts'
import { compareDatetimes, IsoDatetime } from './iso-date.ts'

export const City = z.object({
  id: z.uuid(),
  name: z.string(),
  timezone: Timezone,
})
export type City = z.infer<typeof City>

export const Venue = z.object({
  id: z.uuid(),
  name: z.string(),
  city: City,
})
export type Venue = z.infer<typeof Venue>

export const Genre = z.object({
  id: z.uuid(),
  name: z.string(),
})
export type Genre = z.infer<typeof Genre>

export const Artist = z.object({
  id: z.uuid(),
  name: z.string(),
  genres: z.array(Genre),
})
export type Artist = z.infer<typeof Artist>

export const Concert = z.object({
  id: z.uuid(),
  artist: Artist,
  venue: Venue,
  addedAt: IsoDatetime,
  startsAt: IsoDatetime,
})
export type Concert = z.infer<typeof Concert>

export const ConcertResponse = z.object({
  concerts: z.array(Concert),
})
export type ConcertResponse = z.infer<typeof ConcertResponse>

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
