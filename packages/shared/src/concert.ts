import * as z from 'zod'

import { compareDatetimes, IsoDatetime } from './iso-date.ts'

export const City = z.object({
  id: z.uuid(),
  name: z.string(),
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
  date: IsoDatetime,
})
export type Concert = z.infer<typeof Concert>

export const ConcertResponse = z.object({
  concerts: z.array(Concert),
})
export type ConcertResponse = z.infer<typeof ConcertResponse>

export function venueLabel(venue: Venue): string {
  return `${venue.name}, ${venue.city.name}`
}

export function bySoonest(a: Concert, b: Concert): number {
  return (
    compareDatetimes(a.date, b.date) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  )
}
