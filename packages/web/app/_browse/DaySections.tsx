import type { DayGroup } from '@fanout/shared'
import { ConcertRow } from './ConcertRow'
import { dayHeading, fullDay } from '../../lib/format/format'
import { SectionStack, topRuleClass } from './section-stack'

/** The by-date result: one section per day, in the order the browse module gives. */
export function DaySections({ days }: { days: readonly DayGroup[] }) {
  return (
    <SectionStack>
      {days.map((group, index) => {
        const headingId = `day-${group.day}`
        return (
          <section
            key={group.day}
            aria-labelledby={headingId}
            className={`min-w-0 border-t-4 pt-3 ${topRuleClass(index)}`}
          >
            <h2
              id={headingId}
              className="font-display text-4xl leading-[0.95] font-extrabold uppercase"
            >
              <time dateTime={group.day} title={fullDay(group.day)}>
                {dayHeading(group.day)}
              </time>
            </h2>
            <ol className="mt-3 divide-y divide-bone/15">
              {group.concerts.map((entry) => (
                <ConcertRow
                  key={entry.concert.id}
                  entry={entry}
                  lead="artist"
                />
              ))}
            </ol>
          </section>
        )
      })}
    </SectionStack>
  )
}
