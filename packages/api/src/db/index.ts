import { fileURLToPath } from 'node:url'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { relations } from './relations.ts'

export function createDatabase(url: string) {
  return drizzle(url, { relations })
}

export type Database = ReturnType<typeof createDatabase>

export async function migrateDatabase(db: Database): Promise<void> {
  await migrate(db, {
    migrationsFolder: fileURLToPath(new URL('../../drizzle', import.meta.url)),
  })
}
