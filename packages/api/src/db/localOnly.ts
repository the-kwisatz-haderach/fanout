import { env } from '../env.ts'

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

/**
 * Stops a dev-only database script unless it targets a local database in
 * development, so dummy data or a drop never reaches a shared environment.
 */
export function assertLocalDatabase(script: string): void {
  const host = new URL(env.DATABASE_URL).hostname
  if (env.NODE_ENV !== 'development' || !LOCAL_HOSTS.has(host)) {
    throw new Error(
      `${script}: refusing to run against ${host} with NODE_ENV=${env.NODE_ENV}. ` +
        'Only allowed for a local database in development.',
    )
  }
}
