import type { NavigateOptions } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { useRouter, usePathname } from 'next/navigation'
import { useCallback, useMemo } from 'react'

type QueryParamValue = string | string[] | null

const createQueryString = (name: string, value: QueryParamValue) => {
  const params = new URLSearchParams(window.location.search)
  if (Array.isArray(value)) {
    params.delete(name)
    value.forEach((v) => {
      params.append(name, v)
    })
  } else if (value) {
    params.set(name, value)
  } else {
    params.delete(name)
  }
  return params.toString()
}

export const useUpdateQueryParam = () => {
  const router = useRouter()
  const pathname = usePathname()

  const setParam = useCallback(
    (key: string, value: QueryParamValue, options?: NavigateOptions) => {
      router.replace(pathname + '?' + createQueryString(key, value), options)
    },
    [router, pathname],
  )

  const deleteParam = useCallback(
    (key: string, options?: NavigateOptions) => {
      router.replace(pathname + '?' + createQueryString(key, null), options)
    },
    [router, pathname],
  )

  const clearParams = useCallback(
    (options?: NavigateOptions) => {
      router.replace(pathname, options)
    },
    [router, pathname],
  )

  return useMemo(
    () => ({ setParam, clearParams, deleteParam }),
    [setParam, clearParams, deleteParam],
  )
}
