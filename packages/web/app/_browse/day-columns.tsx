import type { DayGroup } from "@fanout/shared";
import { ColumnGrid, topRuleClass } from "./column-grid";
import { ConcertRow } from "./concert-row";
import { dayHeading, fullDate } from "./format";

/** The by-date result: one column per day, in the order the browse module gives. */
export function DayColumns({ days }: { days: readonly DayGroup[] }) {
  return (
    <ColumnGrid>
      {days.map((day, index) => {
        const headingId = `day-${day.dayStart}`;
        return (
          <section
            key={day.dayStart}
            aria-labelledby={headingId}
            className={`min-w-0 border-t-4 pt-3 ${topRuleClass(index)}`}
          >
            <h2
              id={headingId}
              className="font-display text-4xl leading-[0.95] font-extrabold uppercase"
            >
              <time dateTime={day.dayStart} title={fullDate(day.dayStart)}>
                {dayHeading(day.dayStart)}
              </time>
            </h2>
            <ol className="mt-3 divide-y divide-bone/15">
              {day.concerts.map((entry) => (
                <ConcertRow key={entry.concert.id} entry={entry} lead="artist" />
              ))}
            </ol>
          </section>
        );
      })}
    </ColumnGrid>
  );
}
