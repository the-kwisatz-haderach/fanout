import { cacheLife, cacheTag } from 'next/cache'
import { fetchFromApi } from './fetchFromApi'
import type {
  Artist,
  City,
  Concert,
  ConcertFilters,
  Genre,
  Venue,
} from '@fanout/shared'
import {
  ConcertResponse,
  ArtistResponse,
  GenreResponse,
  VenueResponse,
  CityResponse,
} from '@fanout/shared'

export const fetchConcerts = async (
  filters: ConcertFilters = {},
): Promise<Concert[]> => {
  'use cache'
  cacheLife('minutes')
  cacheTag('concerts')

  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    // Left out, a filter keeps every Concert; `null` means the same.
    if (value != null) params.set(key, value)
  })

  return (
    await fetchFromApi({
      path: '/concerts',
      query: params.size > 0 ? params.toString() : undefined,
      schema: ConcertResponse,
      empty: { concerts: [] },
    })
  ).concerts
}

// Cached per request: the top bar and the results both need these.

export const fetchArtists = async (): Promise<Artist[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('artists')
  return (
    await fetchFromApi({
      path: '/artists',
      schema: ArtistResponse,
      empty: { artists: [] },
    })
  ).artists
}

export const fetchGenres = async (): Promise<Genre[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('genres')
  return (
    await fetchFromApi({
      path: '/genres',
      schema: GenreResponse,
      empty: { genres: [] },
    })
  ).genres
}

export const fetchVenues = async (): Promise<Venue[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('venues')
  return (
    await fetchFromApi({
      path: '/venues',
      schema: VenueResponse,
      empty: { venues: [] },
    })
  ).venues
}

export const fetchCities = async (): Promise<City[]> => {
  'use cache'
  cacheLife('hours')
  cacheTag('cities')
  return (
    await fetchFromApi({
      path: '/cities',
      schema: CityResponse,
      empty: { cities: [] },
    })
  ).cities
}
