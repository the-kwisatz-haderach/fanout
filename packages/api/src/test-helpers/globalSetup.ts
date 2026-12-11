import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql'
import type { TestProject } from 'vitest/node'
import { createDatabase, migrateDatabase } from '../db/index.ts'

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string
  }
}

const POSTGRES_IMAGE = 'postgres:17-alpine'

export default async function setup(project: TestProject) {
  const container = await startPostgres()
  const databaseUrl = container.getConnectionUri()

  const db = createDatabase(databaseUrl)
  try {
    await migrateDatabase(db)
  } finally {
    await db.$client.end()
  }

  project.provide('databaseUrl', databaseUrl)

  return async () => {
    await container.stop()
  }
}

async function startPostgres(): Promise<StartedPostgreSqlContainer> {
  try {
    return await new PostgreSqlContainer(POSTGRES_IMAGE).start()
  } catch (error) {
    throw new Error(
      'Could not start the test Postgres container. The api tests need ' +
        'Docker: make sure Docker is installed and running.',
      { cause: error },
    )
  }
}
