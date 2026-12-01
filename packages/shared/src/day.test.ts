import { describe, expect, it } from 'vitest'
import { dayOf, Timezone } from './index.ts'

const losAngeles = Timezone.parse('America/Los_Angeles')
const berlin = Timezone.parse('Europe/Berlin')

describe('dayOf', () => {
  it('puts an evening Concert in Los Angeles on its local Day, not the UTC one', () => {
    // 20:00 PDT on 1 June is 03:00 UTC on 2 June.
    expect(dayOf('2030-06-02T03:00:00.000Z', losAngeles)).toBe('2030-06-01')
  })

  it('puts a Concert just after midnight in Berlin on its local Day, not the UTC one', () => {
    // 00:30 CEST on 2 June is 22:30 UTC on 1 June.
    expect(dayOf('2030-06-01T22:30:00.000Z', berlin)).toBe('2030-06-02')
  })
})

describe('Timezone', () => {
  it('rejects a name that is not an IANA timezone', () => {
    expect(Timezone.safeParse('Mars/Olympus_Mons').success).toBe(false)
  })
})
