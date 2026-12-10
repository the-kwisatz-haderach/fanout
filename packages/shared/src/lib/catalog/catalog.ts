import * as z from 'zod'

import { Artist, City, Genre, Venue } from '../concert/model.ts'

export const ArtistResponse = z.object({ artists: z.array(Artist) })
export type ArtistResponse = z.infer<typeof ArtistResponse>

export const GenreResponse = z.object({ genres: z.array(Genre) })
export type GenreResponse = z.infer<typeof GenreResponse>

export const VenueResponse = z.object({ venues: z.array(Venue) })
export type VenueResponse = z.infer<typeof VenueResponse>

export const CityResponse = z.object({ cities: z.array(City) })
export type CityResponse = z.infer<typeof CityResponse>
