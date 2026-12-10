import { Suspense } from 'react'
import { CitySelectView, ConnectedCitySelect } from './CitySelectClient'
import { fetchCities } from '@/lib/api'

interface Props {
  className: string
}

async function LoadedCitySelect({ className }: Props) {
  return (
    <ConnectedCitySelect cities={await fetchCities()} className={className} />
  )
}

export async function CitySelect({ className }: Props) {
  return (
    <Suspense
      fallback={
        <CitySelectView
          cities={[]}
          className={`${className} w-full md:w-auto`}
          disabled
        />
      }
    >
      <LoadedCitySelect className={`${className} w-full md:w-auto`} />
    </Suspense>
  )
}
