import Link from 'next/link'
import { CitySelect } from '@/components/CitySelect'
import { TopSearch } from '@/components/TopSearch'
import { DateRangeSelect } from '@/components/DateRangeSelect'

const control =
  'h-10 border border-bone/40 bg-ink px-3 text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process'

export function TopBar() {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-bone/20 px-4 py-3 md:px-6">
      <Link
        href="/"
        className="font-display text-3xl leading-none font-extrabold tracking-wide uppercase"
      >
        Fanout
      </Link>

      <TopSearch className={control} />

      {/* On phones: a row of its own under logo and sign-in, the two selects sharing it. */}
      <div className="order-1 flex w-full gap-3 *:flex-1 md:order-0 md:w-auto md:gap-4 md:*:flex-none">
        <CitySelect className={control} />
        <DateRangeSelect className={control} />
      </div>

      <Link
        href="/sign-in"
        prefetch={false}
        className="ml-auto font-semibold underline-offset-4 hover:underline"
      >
        Sign in
      </Link>
    </header>
  )
}
