import { ConcertResponse } from '@fanout/shared'

const API_BASE_URL = process.env.API_URL

const fetchApi = (path: string, init?: RequestInit) => {
  if (API_BASE_URL === undefined) {
    throw new Error('API_URL is not set')
  }
  return fetch(API_BASE_URL + path, init)
}

export const fetchConcerts = async (): Promise<ConcertResponse> => {
  try {
    const res = await fetchApi('/concerts')
    if (!res.ok) {
      throw new Error('failed to fetch concerts')
    }
    const json: unknown = await res.json()
    const parsed = ConcertResponse.safeParse(json)
    if (parsed.success) {
      return parsed.data
    }
    console.error('error when parsing ConcertResponse', parsed.error)
    return {
      concerts: [],
    }
  } catch (err) {
    console.error('failed to fetch concerts', err)
    return {
      concerts: [],
    }
  }
}
