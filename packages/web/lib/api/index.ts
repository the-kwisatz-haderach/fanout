import { Concert } from '@fanout/shared'

const API_BASE_URL = process.env.API_URL

const fetchApi = (path: string, init?: RequestInit) =>
  fetch(API_BASE_URL + path, init)

export const fetchConcerts = async () => {
  try {
    const res = await fetchApi('/')
    if (!res.ok) {
      throw new Error('failed to fetch concerts')
    }
    const json = await res.json()
    const parsed = Concert.safeParse(json)
    if (parsed.success) {
      return parsed.data
    }
    console.error(parsed.error)
    return
  } catch (err) {
    console.error(err)
    throw new Error('failed to fetch concerts')
  }
}
