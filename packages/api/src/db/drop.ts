/**
 * Drops every table and the migration journal, leaving an empty database.
 * The next api start (or `db:seed`) re-applies all migrations from scratch.
 */
import { sql } from 'drizzle-orm'

import { env } from '../env.ts'
import { createDatabase } from './index.ts'
import { assertLocalDatabase } from './local-only.ts'

assertLocalDatabase('db:drop')

const db = createDatabase(env.DATABASE_URL)

try {
  await db.execute(sql`drop schema if exists drizzle cascade`)
  await db.execute(sql`drop schema if exists public cascade`)
  await db.execute(sql`create schema public`)
  console.log('db:drop: dropped all tables and migration history')
} finally {
  await db.$client.end()
}
