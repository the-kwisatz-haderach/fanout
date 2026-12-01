import { sql } from 'drizzle-orm'
import { afterAll, beforeEach, inject } from 'vitest'
import { app } from '../app.ts'
import { createDatabase, type Database } from '../db/index.ts'

/**
 * Builds the app against the run's test database through the production
 * `app({ db })` factory, empties every table before each test, and closes the
 * app and database when the calling test file finishes.
 * Call it once at the top of a test file or `describe` block.
 */
export function setupTestApp() {
  const db = createDatabase(inject('databaseUrl'))
  const fastify = app({ db }, { logger: false })

  beforeEach(async () => {
    await emptyAllTables(db)
  })

  afterAll(async () => {
    await fastify.close()
    await db.$client.end()
  })

  return { app: fastify, db }
}

// Lists the tables at run time so tables added by future migrations are
// emptied too. The migration journal lives in the `drizzle` schema, not
// `public`, so it is left alone.
async function emptyAllTables(db: Database): Promise<void> {
  const { rows } = await db.execute<{ tablename: string }>(
    sql`select tablename from pg_tables where schemaname = 'public'`,
  )
  if (rows.length === 0) return
  const tables = sql.join(
    rows.map(({ tablename }) => sql.identifier(tablename)),
    sql`, `,
  )
  await db.execute(sql`truncate table ${tables} restart identity cascade`)
}
