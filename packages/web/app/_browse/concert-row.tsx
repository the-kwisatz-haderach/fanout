import Link from "next/link";
import type { ConcertEntry } from "@fanout/shared";
import { InterestedToggle } from "./interested-toggle";
import { nearLeadClass, NearYouLabel } from "./near-you";
import { RowLead, type RowLeadKind } from "./row-lead";

/**
 * One concert: its start time (or artist, when grouped by date), city and, when near you,
 * venue, linking to the concert, with a toggle for being interested in it.
 * `data-starts-at` lets the sticky bar track which days are in view.
 */
export function ConcertRow({ entry, lead = "date" }: { entry: ConcertEntry; lead?: RowLeadKind }) {
  const { concert } = entry;

  return (
    <li data-starts-at={concert.date} className="flex items-start gap-2">
      <Link
        href={`/concerts/${concert.id}`}
        prefetch={false}
        className="group grid min-w-0 flex-1 grid-cols-[7rem_1fr] items-baseline gap-x-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process"
      >
        <RowLead
          kind={lead}
          concert={concert}
          className={nearLeadClass(entry.near)}
        />
        <span className={`min-w-0 break-words ${entry.near ? "" : "text-bone/60"}`}>
          <span className="block font-semibold uppercase tracking-wide group-hover:underline">
            {concert.venue.city.name}
          </span>
          {entry.near && (
            <>
              <span className="block text-sm text-bone/70">{concert.venue.name}</span>
              <NearYouLabel />
            </>
          )}
        </span>
      </Link>
      <InterestedToggle concert={concert} />
    </li>
  );
}
