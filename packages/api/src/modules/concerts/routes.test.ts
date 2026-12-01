import { ConcertResponse } from '@fanout/shared'
import { describe, expect, it } from 'vitest'
import { defined } from '../../defined.ts'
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

    const genreId = (name: string) =>
      defined(
        concert.artist.genres.find((genre) => genre.name === name),
        `Genre ${name}`,
      ).id

    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    // Genres come back in no particular order.
    const concerts = response.json<ConcertResponse>().concerts.map((c) => ({
      ...c,
      artist: {
        ...c.artist,
        genres: [...c.artist.genres].sort((a, b) => a.name.localeCompare(b.name)),
      },
    }))
    expect(concerts).toEqual([
      {
        id: concert.id,
        addedAt: concert.addedAt.toISOString(),
        date: concert.date.toISOString(),
        artist: {
          id: concert.artist.id,
          name: 'Fever Ray',
          genres: [
            { id: genreId('Art pop'), name: 'Art pop' },
            { id: genreId('Electronic'), name: 'Electronic' },
          ],
        },
        venue: {
          id: concert.venue.id,
          name: 'Debaser',
          city: { id: concert.venue.city.id, name: 'Stockholm' },
        },
      },
    ])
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
      response.json<ConcertResponse>().concerts.map((concert) => concert.id),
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
