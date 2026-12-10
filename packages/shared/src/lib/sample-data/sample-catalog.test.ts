import { describe, expect, it } from 'vitest'

import { Artist, City, Genre, Venue } from '../concert/model.ts'
import {
  SAMPLE_ARTIST_SPECS,
  SAMPLE_CITIES,
  SAMPLE_GENRES,
  SAMPLE_VENUES,
} from './sample-catalog.ts'

const cities = Object.values(SAMPLE_CITIES)
const genres = Object.values(SAMPLE_GENRES)
const artists = SAMPLE_ARTIST_SPECS.map((spec) => spec.artist)

describe('sample catalog', () => {
  it('passes the shared schemas', () => {
    for (const city of cities) City.parse(city)
    for (const venue of SAMPLE_VENUES) Venue.parse(venue)
    for (const genre of genres) Genre.parse(genre)
    for (const artist of artists) Artist.parse(artist)
  })

  it('never reuses an id', () => {
    const ids = [...cities, ...SAMPLE_VENUES, ...genres, ...artists].map(
      (entry) => entry.id,
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  // The seed inserts each list once and links entries by id.
  it('only refers to its own Cities and Genres', () => {
    for (const venue of SAMPLE_VENUES) expect(cities).toContain(venue.city)
    for (const artist of artists) {
      for (const genre of artist.genres) expect(genres).toContain(genre)
    }
  })

  it('gives every Artist between 1 and 15 Concerts', () => {
    for (const { concertCount } of SAMPLE_ARTIST_SPECS) {
      expect(concertCount).toBeGreaterThanOrEqual(1)
      expect(concertCount).toBeLessThanOrEqual(15)
    }
  })
})
