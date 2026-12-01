import {
  ArtistResponse,
  CityResponse,
  GenreResponse,
  VenueResponse,
} from '@fanout/shared'
import { describe, expect, it } from 'vitest'

import { setupTestApp } from '../../test-helpers/app.ts'
import {
  insertArtist,
  insertCity,
  insertGenre,
  insertVenue,
} from '../../test-helpers/factories.ts'

const { app, db } = setupTestApp()

async function get(url: string): Promise<unknown> {
  const response = await app.inject({ method: 'GET', url })
  expect(response.statusCode).toBe(200)
  return response.json()
}

describe.each([
  ['/artists', 'artists'],
  ['/genres', 'genres'],
  ['/venues', 'venues'],
  ['/cities', 'cities'],
])('GET %s', (url, key) => {
  it('returns an empty list when there are none', async () => {
    expect(await get(url)).toEqual({ [key]: [] })
  })
})

describe('GET /artists', () => {
  it('returns Artists with their Genres, both ordered by name', async () => {
    const artist = await insertArtist(db, {
      name: 'Fever Ray',
      genres: [{ name: 'Electronic' }, { name: 'Art pop' }],
    })
    await insertArtist(db, { name: 'Anna von Hausswolff', genres: [] })

    const { artists } = ArtistResponse.parse(await get('/artists'))

    expect(artists.map((a) => a.name)).toEqual(['Anna von Hausswolff', 'Fever Ray'])
    expect(artists[1]).toEqual({
      id: artist.id,
      name: 'Fever Ray',
      genres: [...artist.genres]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ id, name }) => ({ id, name })),
    })
  })

  it('orders Artists with the same name by id', async () => {
    await insertArtist(db, { id: '00000000-0000-4000-8000-000000000002', name: 'Echo' })
    await insertArtist(db, { id: '00000000-0000-4000-8000-000000000001', name: 'Echo' })

    const { artists } = ArtistResponse.parse(await get('/artists'))

    expect(artists.map((a) => a.id)).toEqual([
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000002',
    ])
  })
})

describe('GET /genres', () => {
  it('returns Genres ordered by name', async () => {
    const jazz = await insertGenre(db, { name: 'Jazz' })
    const ambient = await insertGenre(db, { name: 'Ambient' })

    expect(GenreResponse.parse(await get('/genres'))).toEqual({
      genres: [
        { id: ambient.id, name: 'Ambient' },
        { id: jazz.id, name: 'Jazz' },
      ],
    })
  })
})

describe('GET /venues', () => {
  it('returns Venues with their City, ordered by name', async () => {
    const debaser = await insertVenue(db, { name: 'Debaser' })
    const berghain = await insertVenue(db, {
      name: 'Berghain',
      city: { name: 'Berlin', timezone: 'Europe/Berlin' },
    })

    expect(VenueResponse.parse(await get('/venues'))).toEqual({
      venues: [
        {
          id: berghain.id,
          name: 'Berghain',
          city: { id: berghain.city.id, name: 'Berlin', timezone: 'Europe/Berlin' },
        },
        {
          id: debaser.id,
          name: 'Debaser',
          city: { id: debaser.city.id, name: 'Stockholm', timezone: 'Europe/Stockholm' },
        },
      ],
    })
  })
})

describe('GET /cities', () => {
  it('returns Cities with their timezone, ordered by name', async () => {
    const stockholm = await insertCity(db)
    const oslo = await insertCity(db, { name: 'Oslo', timezone: 'Europe/Oslo' })

    expect(CityResponse.parse(await get('/cities'))).toEqual({
      cities: [
        { id: oslo.id, name: 'Oslo', timezone: 'Europe/Oslo' },
        { id: stockholm.id, name: 'Stockholm', timezone: 'Europe/Stockholm' },
      ],
    })
  })
})
