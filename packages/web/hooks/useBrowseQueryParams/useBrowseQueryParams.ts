import type { BrowseQuery } from '@fanout/shared'
import { parseBrowseQueryParams } from '@fanout/shared'
import { useSearchParams } from 'next/navigation'

export const useBrowseQueryParams = (): BrowseQuery => {
  const searchParams = useSearchParams()
  const params = Object.fromEntries(
    [...new Set(searchParams.keys())].map((key) => [
      key,
      searchParams.getAll(key),
    ]),
  )
  return parseBrowseQueryParams(params)
}
