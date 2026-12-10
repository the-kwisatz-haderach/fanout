import { unstable_rethrow } from 'next/navigation'

const API_BASE_URL = process.env.API_URL

interface Schema<T> {
  safeParse: (
    data: unknown,
  ) => { success: true; data: T } | { success: false; error: unknown }
}

interface FetchFromApiArgs<T> {
  path: string
  query?: string
  schema: Schema<T>
  empty: T
}

export async function fetchFromApi<T>({
  path,
  query,
  schema,
  empty,
}: FetchFromApiArgs<T>): Promise<T> {
  try {
    if (API_BASE_URL === undefined) {
      throw new Error('API_URL is not set')
    }
    const pathWithQuery = path + (query ? `?${query}` : '')
    const res = await fetch(API_BASE_URL + pathWithQuery)
    if (!res.ok) {
      throw new Error(`GET ${path} answered ${String(res.status)}`)
    }
    const parsed = schema.safeParse(await res.json())
    if (parsed.success) {
      return parsed.data
    }
    console.error(`unexpected response from GET ${path}`, parsed.error)
  } catch (err) {
    // Next aborts uncached fetches when a prerender completes; that's not a failure.
    unstable_rethrow(err)
    console.error(`failed to fetch ${path}`, err)
  }
  return empty
}
