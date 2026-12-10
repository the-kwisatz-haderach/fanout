import * as z from 'zod'

import { Timezone } from '../time/day.ts'
import { IsoDatetime } from '../time/iso-date.ts'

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
