import { describe, expect, it } from 'vitest'
import { buildConcert } from '../../testing/builders.ts'
import { ConcertFilters, matchesConcertFilters } from './concertFilters.ts'

const STOCKHOLM_ID = '00000000-0000-4000-8000-000000000001'
const BERLIN_ID = '00000000-0000-4000-8000-000000000002'

const concertIn = (cityId: string) => buildConcert({ venue: { city: { id: cityId } } })

describe('ConcertFilters', () => {
  it('keeps the filters and drops the rest of the BrowseQuery', () => {
    expect(
      ConcertFilters.parse({ cityId: STOCKHOLM_ID, grouping: 'date', artistIds: [] }),
    ).toEqual({ cityId: STOCKHOLM_ID })
  })

  it('accepts no filters at all', () => {
    expect(ConcertFilters.parse({})).toEqual({})
  })

  it('rejects a cityId that is not a uuid', () => {
    expect(ConcertFilters.safeParse({ cityId: 'stockholm' }).success).toBe(false)
  })
})

describe('matchesConcertFilters', () => {
  it('keeps every Concert when there are no filters', () => {
    expect(matchesConcertFilters(concertIn(STOCKHOLM_ID), {})).toBe(true)
  })

  it('keeps every Concert when cityId is null', () => {
    expect(matchesConcertFilters(concertIn(STOCKHOLM_ID), { cityId: null })).toBe(true)
  })

  it('keeps a Concert whose Venue is in the City', () => {
    expect(matchesConcertFilters(concertIn(STOCKHOLM_ID), { cityId: STOCKHOLM_ID })).toBe(true)
  })

  it('drops a Concert whose Venue is in another City', () => {
    expect(matchesConcertFilters(concertIn(BERLIN_ID), { cityId: STOCKHOLM_ID })).toBe(false)
  })
})
