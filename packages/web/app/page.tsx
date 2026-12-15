import { Suspense } from 'react'

import { BrowseLayout } from './_browse/BrowseLayout'
import { BrowseResults } from './_browse/BrowseResults'
import { StickyBar } from './_browse/StickyBar'
import { ResultsPlaceholder } from './_browse/ResultsPlaceholder'
import { TopBar } from '../components/TopBar'

export default function Home({ searchParams }: PageProps<'/'>) {
  return (
    <>
      <TopBar />
      <div className="flex flex-1 flex-col md:flex-row">
        <Suspense
          fallback={
            <BrowseLayout
              results={
                <>
                  <StickyBar />
                  <ResultsPlaceholder />
                </>
              }
            />
          }
        >
          <BrowseResults searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  )
}
