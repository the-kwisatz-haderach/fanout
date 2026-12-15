import { describe, expect, it } from 'vitest'
import { DEFAULT_BROWSE_QUERY, parseBrowseQueryParams } from '../../index.ts'

const CITY_ID = '6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b'
const VENUE_ID = '7a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d'
const ARTIST_IDS = [
  '5e0b1f7d-2a3c-4d4e-9f8a-9b0c1d2e3f4a',
  '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
]
const GENRE_IDS = [
  '8b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
  '9c4d5e6f-7a8b-4c9d-8e1f-2a3b4c5d6e7f',
]

describe('parseBrowseQueryParams', () => {
  it('is the default query when the URL has no params', () => {
    expect(parseBrowseQueryParams({})).toEqual(DEFAULT_BROWSE_QUERY)
  })

  it('keeps the City alongside a single Artist given as a plain string', () => {
    expect(
      parseBrowseQueryParams({ cityId: CITY_ID, artistIds: ARTIST_IDS[0] }),
    ).toEqual({ ...DEFAULT_BROWSE_QUERY, cityId: CITY_ID, artistIds: [ARTIST_IDS[0]] })
  })

  it('keeps the City alongside a single Genre given as a plain string', () => {
    expect(
      parseBrowseQueryParams({ cityId: CITY_ID, genreIds: GENRE_IDS[0] }),
    ).toEqual({ ...DEFAULT_BROWSE_QUERY, cityId: CITY_ID, genreIds: [GENRE_IDS[0]] })
  })

  it('reads repeated Artists and Genres in URL order', () => {
    expect(
      parseBrowseQueryParams({ artistIds: ARTIST_IDS, genreIds: GENRE_IDS }),
    ).toEqual({ ...DEFAULT_BROWSE_QUERY, artistIds: ARTIST_IDS, genreIds: GENRE_IDS })
  })

  it('reads every single-valued field', () => {
    expect(
      parseBrowseQueryParams({
        cityId: CITY_ID,
        venueId: VENUE_ID,
        dateRangeId: 'next-30-days',
        nearMeOnly: 'true',
        grouping: 'date',
      }),
    ).toEqual({
      ...DEFAULT_BROWSE_QUERY,
      cityId: CITY_ID,
      venueId: VENUE_ID,
      dateRangeId: 'next-30-days',
      nearMeOnly: true,
      grouping: 'date',
    })
  })

  it('takes the first value of a single-valued field given more than once', () => {
    expect(parseBrowseQueryParams({ cityId: [CITY_ID, VENUE_ID] })).toEqual({
      ...DEFAULT_BROWSE_QUERY,
      cityId: CITY_ID,
    })
  })

  it('falls back to the default for one invalid param and keeps the others', () => {
    expect(
      parseBrowseQueryParams({
        cityId: CITY_ID,
        artistIds: 'not-a-uuid',
        grouping: 'sideways',
        genreIds: GENRE_IDS[1],
      }),
    ).toEqual({ ...DEFAULT_BROWSE_QUERY, cityId: CITY_ID, genreIds: [GENRE_IDS[1]] })
  })
})
