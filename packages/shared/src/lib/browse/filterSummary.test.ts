import { describe, expect, it } from 'vitest'
import { activeFilterCount, DEFAULT_BROWSE_QUERY, type BrowseQuery } from '../../index.ts'

const ARTIST_ID = '5e0b1f7d-2a3c-4d4e-9f8a-9b0c1d2e3f4a'
const CITY_ID = '6f1c2a8e-3b4d-4e5f-8a9b-0c1d2e3f4a5b'
const VENUE_ID = '7a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d'
const GENRE_IDS = [
  '8b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e',
  '9c4d5e6f-7a8b-4c9d-8e1f-2a3b4c5d6e7f',
]

function query(overrides: Partial<BrowseQuery> = {}): BrowseQuery {
  return { ...DEFAULT_BROWSE_QUERY, ...overrides }
}

describe('activeFilterCount', () => {
  it('is zero with every filter at its default', () => {
    expect(activeFilterCount(query())).toBe(0)
  })

  it("doesn't count Your Artists, which are not a filter", () => {
    expect(activeFilterCount(query({ artistIds: [ARTIST_ID] }))).toBe(0)
  })

  it('counts chosen genres as one filter, however many there are', () => {
    expect(activeFilterCount(query({ genreIds: GENRE_IDS }))).toBe(1)
  })

  it('counts a chosen venue', () => {
    expect(activeFilterCount(query({ venueId: VENUE_ID }))).toBe(1)
  })

  it('counts "near me" only when it applies', () => {
    expect(activeFilterCount(query({ nearMeOnly: true }))).toBe(0)
    expect(activeFilterCount(query({ nearMeOnly: true, cityId: CITY_ID }))).toBe(1)
  })

  it('adds up every filter in effect', () => {
    expect(
      activeFilterCount(
        query({ genreIds: GENRE_IDS, venueId: VENUE_ID, nearMeOnly: true, cityId: CITY_ID }),
      ),
    ).toBe(3)
  })
})
