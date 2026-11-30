import * as z from 'zod'

import { compareDatetimes, IsoDatetime } from './iso-date.ts'

/** A city concerts take place in. "Near you" means in the selected city. */
export const City = z.object({
  id: z.string(),
  name: z.string(),
})
export type City = z.infer<typeof City>

export const Venue = z.object({
  id: z.string(),
  name: z.string(),
  city: City,
})
export type Venue = z.infer<typeof Venue>

export const Genre = z.object({
  id: z.string(),
  name: z.string(),
})
export type Genre = z.infer<typeof Genre>

export const Band = z.object({
  id: z.string(),
  name: z.string(),
  genres: z.array(Genre),
})
export type Band = z.infer<typeof Band>

/** How many tickets are left for a concert. */
export const TicketState = z.enum(['available', 'low', 'sold-out'])
export type TicketState = z.infer<typeof TicketState>

/** Who is going to a concert, as counts only: no faces, names or profiles. */
export const FanSignal = z.object({
  /** Fans going to this concert. */
  going: z.number().int().nonnegative(),
  /** Of those, how many share at least one of the visitor's bands. */
  sharesYourBands: z.number().int().nonnegative(),
})
export type FanSignal = z.infer<typeof FanSignal>

/** One date on a band's tour. */
export const Concert = z.object({
  id: z.string(),
  band: Band,
  venue: Venue,
  startsAt: IsoDatetime,
  tickets: TicketState,
  fans: FanSignal,
})
export type Concert = z.infer<typeof Concert>

/** A venue as listed on its own, e.g. "Big Hall, Stockholm". */
export function venueLabel(venue: Venue): string {
  return `${venue.name}, ${venue.city.name}`
}

/** Orders concerts soonest first; same-day concerts by id, so the order is stable. */
export function bySoonest(a: Concert, b: Concert): number {
  return (
    compareDatetimes(a.startsAt, b.startsAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  )
}
