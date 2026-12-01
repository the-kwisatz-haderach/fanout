import type { Concert } from "@fanout/shared";
import { dateParts, fullDate } from "./format";

/** What a concert row leads with: its start time (by artist) or its artist (by date). */
export type RowLeadKind = "date" | "artist";

/** The row's large lead type. `className` carries per-concert treatments (e.g. near you). */
export function RowLead({
  kind,
  concert,
  className = "",
}: {
  kind: RowLeadKind;
  concert: Concert;
  className?: string;
}) {
  if (kind === "artist") {
    return (
      <span
        className={`min-w-0 font-display text-xl leading-none font-extrabold break-words uppercase ${className}`}
      >
        {concert.artist.name}
      </span>
    );
  }

  const { day, month } = dateParts(concert.date);
  return (
    <time
      dateTime={concert.date}
      title={fullDate(concert.date)}
      className={`font-display text-2xl leading-none font-extrabold whitespace-nowrap uppercase ${className}`}
    >
      {day} {month}
    </time>
  );
}
