import { concertDay, type Concert } from '@fanout/shared'
import { dayParts, fullStart } from '../../lib/format/format'

/** What a concert row leads with: its Day (by artist) or its artist (by date). */
export type RowLeadKind = 'date' | 'artist'

/** The row's large lead type. `className` carries per-concert treatments (e.g. near you). */
export function RowLead({
  kind,
  concert,
  className = '',
}: {
  kind: RowLeadKind
  concert: Concert
  className?: string
}) {
  if (kind === 'artist') {
    return (
      <span
        className={`min-w-0 font-display text-xl leading-none font-extrabold break-words uppercase ${className}`}
      >
        {concert.artist.name}
      </span>
    )
  }

  const { day, month } = dayParts(concertDay(concert))
  return (
    <time
      dateTime={concert.startsAt}
      title={fullStart(concert)}
      className={`font-display text-2xl leading-none font-extrabold whitespace-nowrap uppercase ${className}`}
    >
      {day} {month}
    </time>
  )
}
