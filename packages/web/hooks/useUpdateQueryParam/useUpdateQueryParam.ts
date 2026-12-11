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
    (key: string, value: QueryParamValue) => {
      router.replace(pathname + '?' + createQueryString(key, value))
    },
    [router, pathname],
  )

  const deleteParam = useCallback(
    (key: string) => {
      router.replace(pathname + '?' + createQueryString(key, null))
    },
    [router, pathname],
  )

  const clearParams = useCallback(() => {
    router.replace(pathname)
  }, [router, pathname])

  return useMemo(
    () => ({ setParam, clearParams, deleteParam }),
    [setParam, clearParams, deleteParam],
  )
}
