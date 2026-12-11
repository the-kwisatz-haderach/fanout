import type { ArtistSource, EmptyReason } from "@fanout/shared";

/**
 * Copy for each reason, worded for whose artists were in question: the visitor's own
 * (`yours`) or, with none picked yet, any artist (`popular`).
 */
const MESSAGES: Record<EmptyReason, Record<ArtistSource, { heading: string; body: string }>> = {
  "no-artists": {
    yours: {
      heading: "No concerts to show",
      body: "None of your artists have upcoming concerts. Add more artists in the filter panel.",
    },
    popular: {
      heading: "No concerts to show",
      body: "You haven't picked any artists, and there are no upcoming concerts to suggest any from yet. Add the artists you love in the filter panel.",
    },
  },
  "filters-too-narrow": {
    yours: {
      heading: "Nothing matches",
      body: "Your filters leave no concerts for your artists. Clear them to start over; your artists stay.",
    },
    popular: {
      heading: "Nothing matches",
      body: "Your filters leave no concerts to suggest artists from. Clear them to see popular artists again, or add your own artists in the filter panel.",
    },
  },
};

/** The main area when the browse module returns nothing, with the reason it gives. */
export function EmptyResult({
  reason,
  source,
  onClearFilters,
}: {
  reason: EmptyReason;
  source: ArtistSource;
  onClearFilters: () => void;
}) {
  const { heading, body } = MESSAGES[reason][source];

  return (
    <section role="status" className="max-w-md border-t-4 border-bone pt-3">
      <h2 className="font-display text-4xl leading-[0.95] font-extrabold uppercase">
        {heading}
      </h2>
      <p className="mt-3 text-bone/80">{body}</p>
      {reason === "filters-too-narrow" && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-6 h-11 bg-process px-5 font-display text-xl font-extrabold tracking-wide text-ink uppercase hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process"
        >
          Clear filters
        </button>
      )}
    </section>
  );
}
