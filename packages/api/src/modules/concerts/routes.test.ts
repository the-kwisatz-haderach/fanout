import { ConcertResponse } from '@fanout/shared'
import { describe, expect, it } from 'vitest'
import { setupTestApp } from '../../test-helpers/app.ts'
import { insertConcert } from '../../test-helpers/factories.ts'

describe('GET /concerts', () => {
  const { app, db } = setupTestApp()

  it('returns an empty list when there are no Concerts', async () => {
    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ concerts: [] })
  })

  it('returns a Concert with its Artist and Genres, and its Venue and City', async () => {
    const concert = await insertConcert(db, {
      artist: {
        name: 'Fever Ray',
        genres: [{ name: 'Electronic' }, { name: 'Art pop' }],
      },
      venue: { name: 'Debaser', city: { name: 'Stockholm' } },
    })

    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({
      concerts: [
        {
          id: concert.id,
          addedAt: expect.any(String),
          date: expect.any(String),
          artist: {
            id: concert.artist.id,
            name: 'Fever Ray',
            genres: expect.arrayContaining([
              { id: concert.artist.genres[0]!.id, name: 'Electronic' },
              { id: concert.artist.genres[1]!.id, name: 'Art pop' },
            ]),
          },
          venue: {
            id: concert.venue.id,
            name: 'Debaser',
            city: { id: concert.venue.city.id, name: 'Stockholm' },
          },
        },
      ],
    })
    expect(response.json().concerts[0].artist.genres).toHaveLength(2)
  })

  it('orders Concerts by date, then by id for Concerts on the same date', async () => {
    const sameDate = new Date('2030-03-10T20:00:00.000Z')
    await insertConcert(db, {
      id: '00000000-0000-4000-8000-000000000003',
      date: new Date('2030-03-12T20:00:00.000Z'),
    })
    await insertConcert(db, {
      id: '00000000-0000-4000-8000-000000000002',
      date: sameDate,
    })
    await insertConcert(db, {
      id: '00000000-0000-4000-8000-000000000004',
      date: new Date('2030-03-01T20:00:00.000Z'),
    })
    await insertConcert(db, {
      id: '00000000-0000-4000-8000-000000000001',
      date: sameDate,
    })

    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    expect(
      response.json().concerts.map((concert: { id: string }) => concert.id),
    ).toEqual([
      '00000000-0000-4000-8000-000000000004',
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000002',
      '00000000-0000-4000-8000-000000000003',
    ])
  })

  it('returns dates as ISO datetime strings that satisfy ConcertResponse', async () => {
    await insertConcert(db, {
      addedAt: new Date('2030-01-15T09:30:00.000Z'),
      date: new Date('2030-04-20T19:00:00.000Z'),
    })

    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    const body = ConcertResponse.parse(response.json())
    expect(body.concerts[0]).toMatchObject({
      addedAt: '2030-01-15T09:30:00.000Z',
      date: '2030-04-20T19:00:00.000Z',
    })
  })
})
