/*
 * PROTOTYPE — throwaway. Lives on branch `prototype/stacked-concert-list` only.
 *
 * Question: what shape should the concert list take once groups stop sitting side by side?
 * Variants, switched by `?variant=` on `/`:
 *   current — today's ColumnGrid (baseline)
 *   A       — narrow stack: sections one under another, heading above, max ~40rem, rows as today
 *   B       — ledger: heading in a sticky left gutter, rows to its right
 *   C       — wide lines: sections stacked full width, each concert's details spread across one line
 * All three keep the cycling coloured top rules (Q5) and show every concert (Q6).
 */
import type { ReactNode } from "react";
import type { ArtistGroup, BrowseResult, ConcertEntry, DayGroup } from "@fanout/shared";
import { concertDay } from "@fanout/shared";
import Link from "next/link";
import { ArtistColumns } from "./artist-columns";
import { topRuleClass } from "./column-grid";
import { ConcertRow } from "./concert-row";
import { DayColumns } from "./day-columns";
import { dayHeading, fullDay, shownConcertsSummaryLine, startTime } from "./format";
import { InterestedToggle } from "./interested-toggle";
import { nearLeadClass, NearYouLabel, NoConcertsNear } from "./near-you";
import { RowLead, type RowLeadKind } from "./row-lead";

export const VARIANTS = [
  { key: "current", name: "Today's columns" },
  { key: "A", name: "Narrow stack" },
  { key: "B", name: "Ledger" },
  { key: "C", name: "Wide lines" },
] as const;

export type VariantKey = (typeof VARIANTS)[number]["key"];

/** One group (an Artist or a Day), normalised so every variant renders both groupings alike. */
interface Section {
  id: string;
  heading: ReactNode;
  sub?: ReactNode;
  entries: readonly ConcertEntry[];
  lead: RowLeadKind;
}

function sections(result: BrowseResult, cityName: string | null): Section[] {
  if (result.grouping === "date") {
    return result.days.map((group: DayGroup) => ({
      id: `day-${group.day}`,
      heading: (
        <time dateTime={group.day} title={fullDay(group.day)}>
          {dayHeading(group.day)}
        </time>
      ),
      entries: group.concerts,
      lead: "artist",
    }));
  }
  return result.artists.map((group: ArtistGroup) => ({
    id: `artist-${group.artist.id}`,
    heading: group.artist.name,
    sub: (
      <>
        <p className="mt-2 text-sm font-semibold tracking-wide text-bone/70 uppercase">
          {shownConcertsSummaryLine(group.summary)}
        </p>
        {group.noConcertsNear && cityName !== null && <NoConcertsNear cityName={cityName} />}
      </>
    ),
    entries: group.concerts,
    lead: "date",
  }));
}

const headingClass = "font-display text-4xl leading-[0.95] font-extrabold break-words uppercase";

/** A: sections stacked in one readable column; rows exactly as today. */
function NarrowStack({ list }: { list: Section[] }) {
  return (
    <div className="max-w-[40rem] space-y-12">
      {list.map((s, i) => (
        <section key={s.id} aria-labelledby={s.id} className={`border-t-4 pt-3 ${topRuleClass(i)}`}>
          <h2 id={s.id} className={headingClass}>
            {s.heading}
          </h2>
          {s.sub}
          <ol className="mt-3 divide-y divide-bone/15">
            {s.entries.map((entry) => (
              <ConcertRow key={entry.concert.id} entry={entry} lead={s.lead} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** B: heading sticks in a left gutter (below the 4rem date-range bar) while its rows scroll past. */
function Ledger({ list }: { list: Section[] }) {
  return (
    <div className="max-w-[60rem] space-y-12">
      {list.map((s, i) => (
        <section
          key={s.id}
          aria-labelledby={s.id}
          className={`grid gap-x-8 border-t-4 pt-3 md:grid-cols-[18rem_minmax(0,1fr)] ${topRuleClass(i)}`}
        >
          <div className="md:sticky md:top-20 md:self-start">
            <h2 id={s.id} className={headingClass}>
              {s.heading}
            </h2>
            {s.sub}
          </div>
          <ol className="mt-3 divide-y divide-bone/15 md:mt-0">
            {s.entries.map((entry) => (
              <ConcertRow key={entry.concert.id} entry={entry} lead={s.lead} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** C's row: lead | city | venue | time | near | toggle, on one line from `lg` up. */
function WideRow({ entry, lead }: { entry: ConcertEntry; lead: RowLeadKind }) {
  const { concert } = entry;
  const dim = entry.near ? "" : "text-bone/60";
  return (
    <li
      data-day={concertDay(concert)}
      className="grid grid-cols-[7rem_1fr_auto] items-baseline gap-x-4 py-2 lg:grid-cols-[10rem_12rem_1fr_5rem_7rem_auto]"
    >
      <Link
        href={`/concerts/${concert.id}`}
        prefetch={false}
        className="contents focus-visible:outline-2 focus-visible:outline-process"
      >
        <RowLead kind={lead} concert={concert} className={nearLeadClass(entry.near)} />
        <span className={`font-semibold tracking-wide uppercase hover:underline ${dim}`}>
          {concert.venue.city.name}
        </span>
        <span className={`hidden text-sm text-bone/70 lg:block ${dim}`}>{concert.venue.name}</span>
        <time dateTime={concert.startsAt} className="hidden text-sm text-bone/70 tabular-nums lg:block">
          {startTime(concert)}
        </time>
        <span className="hidden lg:block">{entry.near && <NearYouLabel />}</span>
      </Link>
      <InterestedToggle concert={concert} />
    </li>
  );
}

/** C: sections stacked across the full results width; each concert is one long line. */
function WideLines({ list }: { list: Section[] }) {
  return (
    <div className="max-w-[72rem] space-y-12">
      {list.map((s, i) => (
        <section key={s.id} aria-labelledby={s.id} className={`border-t-4 pt-3 ${topRuleClass(i)}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 id={s.id} className={headingClass}>
              {s.heading}
            </h2>
            {s.sub}
          </div>
          <ol className="mt-3 divide-y divide-bone/15">
            {s.entries.map((entry) => (
              <WideRow key={entry.concert.id} entry={entry} lead={s.lead} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export function PrototypeResults({
  variant,
  result,
  cityName,
}: {
  variant: VariantKey;
  result: BrowseResult;
  cityName: string | null;
}) {
  if (variant === "current") {
    return result.grouping === "date" ? (
      <DayColumns days={result.days} />
    ) : (
      <ArtistColumns artists={result.artists} cityName={cityName} />
    );
  }
  const list = sections(result, cityName);
  if (variant === "A") return <NarrowStack list={list} />;
  if (variant === "B") return <Ledger list={list} />;
  return <WideLines list={list} />;
}
