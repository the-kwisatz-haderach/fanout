import { Suspense } from 'react'
import { BrowseLayout } from './_browse/browse-layout'
import { BrowseQueryProvider } from './_browse/browse-query-provider'
import { BrowseResults } from './_browse/browse-results'
import { DateRangeBar } from './_browse/date-range-bar'
import { ResultsPlaceholder } from './_browse/results-placeholder'
import { STARTER_QUERY } from './_browse/starter-query'
import { TopBar } from './top-bar'
import { fetchConcerts } from '@/lib/api'

const Log = (props: any) => {
  console.debug(props)
  return <></>
}

export default async function Home({ searchParams }: PageProps<'/'>) {
  const search = await searchParams
  const concerts = await fetchConcerts()
  const today = new Date().toISOString().slice(0, 10)
  return (
    <BrowseQueryProvider defaults={STARTER_QUERY}>
      <Suspense>
        <Log search={search} />
      </Suspense>
      <TopBar />
      <div className="flex flex-1 flex-col md:flex-row">
        <Suspense
          fallback={
            <BrowseLayout
              results={
                <>
                  <DateRangeBar span={undefined} />
                  <ResultsPlaceholder />
                </>
              }
            />
          }
        >
          <BrowseResults concerts={} />
        </Suspense>
      </div>
    </BrowseQueryProvider>
  )
}
