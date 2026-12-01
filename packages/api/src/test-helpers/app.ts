import { sql } from 'drizzle-orm'
import { afterAll, beforeEach, inject } from 'vitest'
import { app as createApp } from '../app.ts'
import { createDatabase, type Database } from '../db/index.ts'

/** Call it once per test file: it registers `beforeEach` and `afterAll` hooks. */
export function setupTestApp() {
  const db = createDatabase(inject('databaseUrl'))
  const app = createApp({ db }, { logger: false })

  beforeEach(async () => {
    await emptyAllTables(db)
  })

  afterAll(async () => {
    await app.close()
    await db.$client.end()
  })

  return { app, db }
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
