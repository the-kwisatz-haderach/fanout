import { Suspense } from 'react'
import {
  ConnectedDateRangeSelect,
  DateRangeSelectView,
} from './DateRangeSelectClient'

interface Props {
  className?: string
}

export function DateRangeSelect({ className }: Props) {
  return (
    <Suspense
      fallback={
        <DateRangeSelectView
          className={`${className} w-full md:w-auto`}
          disabled
        />
      }
    >
      <ConnectedDateRangeSelect className={`${className} w-full md:w-auto`} />
    </Suspense>
  )
}
