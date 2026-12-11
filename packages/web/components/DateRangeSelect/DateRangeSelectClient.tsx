'use client'

import { useBrowseQueryParams } from '@/hooks/useBrowseQueryParams'
import { useUpdateQueryParam } from '@/hooks/useUpdateQueryParam'
import { DATE_RANGES } from '@fanout/shared'

export function ConnectedDateRangeSelect(props: { className: string }) {
  const query = useBrowseQueryParams()
  const { setParam } = useUpdateQueryParam()
  return (
    <DateRangeSelectView
      {...props}
      initialValue={query.dateRangeId}
      onChange={(dateRangeId) => setParam('dateRangeId', dateRangeId)}
    />
  )
}

export function DateRangeSelectView({
  className,
  onChange,
  initialValue,
  disabled = false,
}: {
  className: string
  onChange?: (dateRangeId: string) => void
  initialValue?: string
  disabled?: boolean
}) {
  return (
    <label className="flex items-center gap-2">
      <span className="sr-only">Date range</span>
      <select
        disabled={disabled}
        name="range"
        value={initialValue}
        onChange={(event) => onChange?.(event.target.value)}
        className={className}
      >
        {DATE_RANGES.map((range) => (
          <option key={range.id} value={range.id}>
            {range.label}
          </option>
        ))}
      </select>
    </label>
  )
}
