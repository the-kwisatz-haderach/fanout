import type { ArtistGroup } from '@fanout/shared'
import { ConcertRow } from './ConcertRow'
import { NoConcertsNear } from './NearYou'
import { shownConcertsSummaryLine } from '../../lib/format/format'
import { topRuleClass } from './section-stack'

/** One artist's shown concerts, headed by their name and a summary of what's shown. */
export function ArtistSection({
  group,
  index,
  cityName,
}: {
  group: ArtistGroup
  index: number
  cityName: string | null
}) {
  const headingId = `artist-${group.artist.id}`

  return (
    <section
      aria-labelledby={headingId}
      className={`min-w-0 border-t-4 pt-3 ${topRuleClass(index)}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2
          id={headingId}
          className="min-w-0 font-display text-4xl leading-[0.95] font-extrabold break-words uppercase"
        >
          {group.artist.name}
        </h2>
        <p className="text-sm font-semibold tracking-wide text-bone/70 uppercase">
          {shownConcertsSummaryLine(group.summary)}
        </p>
      </div>
      {group.noConcertsNear && cityName !== null && (
        <NoConcertsNear cityName={cityName} />
      )}
      <ol className="mt-3 divide-y divide-bone/15">
        {group.concerts.map((entry) => (
          <ConcertRow key={entry.concert.id} entry={entry} />
        ))}
      </ol>
    </section>
  )
}
