import type { ArtistGroup } from "@fanout/shared";
import { ArtistColumn } from "./artist-column";
import { ColumnGrid } from "./column-grid";

/** The by-artist result: one column per artist, in the order the browse module gives. */
export function ArtistColumns({
  artists,
  cityName,
}: {
  artists: readonly ArtistGroup[];
  /** The selected city, or `null` for any city. */
  cityName: string | null;
}) {
  return (
    <ColumnGrid>
      {artists.map((group, index) => (
        <ArtistColumn key={group.artist.id} group={group} index={index} cityName={cityName} />
      ))}
    </ColumnGrid>
  );
}
