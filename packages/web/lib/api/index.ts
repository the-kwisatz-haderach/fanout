import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'
import {
  ArtistResponse,
  CityResponse,
  ConcertResponse,
  GenreResponse,
  VenueResponse,
  type Artist,
  type City,
  type Genre,
  type Venue,
} from '@fanout/shared'

const API_BASE_URL = process.env.API_URL

interface Schema<T> {
  safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: unknown }
}

/**
 * GETs `path` and parses the body with `schema`. On any failure it logs and returns
 * `empty`, so one unreachable endpoint leaves part of the page empty instead of
 * taking the page down. Next's own control-flow errors aren't failures: they're rethrown.
 */
async function fetchFromApi<T>(path: string, schema: Schema<T>, empty: T): Promise<T> {
  try {
    if (API_BASE_URL === undefined) {
      throw new Error('API_URL is not set')
    }
    const res = await fetch(API_BASE_URL + path)
    if (!res.ok) {
      throw new Error(`GET ${path} answered ${String(res.status)}`)
    }
    const parsed = schema.safeParse(await res.json())
    if (parsed.success) {
      return parsed.data
    }
    console.error(`unexpected response from GET ${path}`, parsed.error)
  } catch (err) {
    // Next aborts uncached fetches when a prerender completes; that's not a failure.
    unstable_rethrow(err)
    console.error(`failed to fetch ${path}`, err)
  }
  return empty
}

export const fetchConcerts = (): Promise<ConcertResponse> =>
  fetchFromApi('/concerts', ConcertResponse, { concerts: [] })

// Cached per request: the top bar and the results both need these.

export const fetchArtists = cache(
  async (): Promise<Artist[]> =>
    (await fetchFromApi('/artists', ArtistResponse, { artists: [] })).artists,
)

export const fetchGenres = cache(
  async (): Promise<Genre[]> =>
    (await fetchFromApi('/genres', GenreResponse, { genres: [] })).genres,
)

export const fetchVenues = cache(
  async (): Promise<Venue[]> =>
    (await fetchFromApi('/venues', VenueResponse, { venues: [] })).venues,
)

export const fetchCities = cache(
  async (): Promise<City[]> =>
    (await fetchFromApi('/cities', CityResponse, { cities: [] })).cities,
)
