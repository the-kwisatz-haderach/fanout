'use client'

import type { City } from '@fanout/shared'
import { useUpdateQueryParam } from '@/hooks/useUpdateQueryParam/useUpdateQueryParam'
import { useBrowseQueryParams } from '@/hooks/useBrowseQueryParams'

export function ConnectedCitySelect(props: {
  cities: readonly City[]
  className: string
}) {
  const { cityId } = useBrowseQueryParams()
  const { setParam } = useUpdateQueryParam()
  return (
    <CitySelectView
      {...props}
      initialValue={cityId ?? undefined}
      onChange={(cityId) => setParam('cityId', cityId)}
    />
  )
}

export function CitySelectView({
  cities,
  className,
  initialValue,
  onChange,
  disabled = false,
}: {
  cities: readonly City[]
  initialValue?: string
  onChange?: (cityId: string) => void
  className: string
  disabled?: boolean
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">Your city</span>
      <select
        name="city"
        disabled={disabled}
        value={initialValue}
        onChange={(event) => onChange?.(event.target.value)}
        className={className}
      >
        <option value="">Any city</option>
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>
    </label>
  )
}
