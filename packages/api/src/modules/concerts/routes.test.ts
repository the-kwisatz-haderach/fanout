import { describe, expect, it } from 'vitest'
import { setupTestApp } from '../../test-helpers/app.ts'

describe('GET /concerts', () => {
  const { app } = setupTestApp()

  it('returns an empty list when there are no Concerts', async () => {
    const response = await app.inject({ method: 'GET', url: '/concerts' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ concerts: [] })
  })
})
