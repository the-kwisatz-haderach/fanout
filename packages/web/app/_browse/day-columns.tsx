import type { DayGroup } from "@fanout/shared";
import { ColumnGrid, topRuleClass } from "./column-grid";
import { ConcertRow } from "./concert-row";
import { dayHeading, fullDay } from "./format";

/** The by-date result: one column per day, in the order the browse module gives. */
export function DayColumns({ days }: { days: readonly DayGroup[] }) {
  return (
    <ColumnGrid>
      {days.map((group, index) => {
        const headingId = `day-${group.day}`;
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
                <ConcertRow key={entry.concert.id} entry={entry} lead="artist" />
              ))}
            </ol>
          </section>
        );
      })}
    </ColumnGrid>
  );
}
