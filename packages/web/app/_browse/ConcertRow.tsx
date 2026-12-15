import Link from 'next/link'
import type { ConcertEntry } from '@fanout/shared'
import { startTime } from '../../lib/format/format'
import { InterestedToggle } from './InterestedToggle'
import { nearLeadClass, NearYouLabel } from './NearYou'
import { RowLead, type RowLeadKind } from './RowLead'

/*
 * Below `sm` a row is a column: the lead, then its details (City, start time, Venue, "Near
 * you"), then the Interested toggle, each on its own row, so the details get the full width.
 * From `sm` to `lg` the details stack beside the lead and the toggle sits at the end. From
 * `lg` up it is one line of fixed-width slots (lead, City, Venue, start time, "Near you"),
 * the same in every row, so the slots line up down the page without measuring. The details
 * wrapper turns `display: contents` there so its slots join the link's grid; the link itself
 * never does, or it would lose its box and so its focus ring.
 */
const rowGrid =
  'grid-cols-1 gap-y-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-y-0 lg:grid-cols-[7.5rem_8rem_minmax(0,1fr)_3rem_6rem]'
const leadSlot = 'lg:col-start-1 lg:row-start-1'
const citySlot = 'lg:col-start-2 lg:row-start-1'
const venueSlot = 'lg:col-start-3 lg:row-start-1'
const startTimeSlot = 'lg:col-start-4 lg:row-start-1'
const nearYouSlot = 'lg:col-start-5 lg:row-start-1'

/**
 * One concert: its Day (or artist, when grouped by date), City, Venue and local start time,
 * linking to the concert, with a toggle for being interested in it.
 */
export function ConcertRow({
  entry,
  lead = 'date',
}: {
  entry: ConcertEntry
  lead?: RowLeadKind
}) {
  const { concert } = entry

  return (
    <li className="flex flex-col items-start sm:flex-row sm:gap-2">
      <Link
        href={`/concerts/${concert.id}`}
        prefetch={false}
        className={`group grid w-full min-w-0 flex-1 items-baseline sm:w-auto gap-x-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process ${rowGrid}`}
      >
        <RowLead
          kind={lead}
          concert={concert}
          className={`${leadSlot} ${nearLeadClass(entry.near)}`}
        />
        <span
          className={`min-w-0 break-words lg:contents ${entry.near ? '' : 'text-bone/60'}`}
        >
          <span
            className={`block min-w-0 font-semibold tracking-wide uppercase group-hover:underline ${citySlot}`}
          >
            {concert.venue.city.name}
          </span>
          <time
            dateTime={concert.startsAt}
            className={`block text-sm text-bone/70 tabular-nums ${startTimeSlot}`}
          >
            {startTime(concert)}
          </time>
          <span className={`block min-w-0 text-sm text-bone/70 ${venueSlot}`}>
            {concert.venue.name}
          </span>
          {entry.near && (
            <span className={nearYouSlot}>
              <NearYouLabel />
            </span>
          )}
        </span>
      </Link>
      <InterestedToggle concert={concert} />
    </li>
  )
}
