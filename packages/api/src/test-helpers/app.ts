import { afterAll, inject } from 'vitest'
import { app } from '../app.ts'
import { createDatabase } from '../db/index.ts'

/**
 * Builds the app against the run's test database through the production
 * `app({ db })` factory, and closes both when the calling test file finishes.
 * Call it once at the top of a test file or `describe` block.
 */
export function setupTestApp() {
  const db = createDatabase(inject('databaseUrl'))
  const fastify = app({ db }, { logger: false })

  afterAll(async () => {
    await fastify.close()
    await db.$client.end()
  })

  return { app: fastify, db }
}
