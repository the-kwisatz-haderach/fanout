import type { ArtistGroup } from '@fanout/shared'
import { ArtistSection } from './ArtistSection'
import { SectionStack } from './section-stack'

/** The by-artist result: one section per artist, in the order the browse module gives. */
export function ArtistSections({
  artists,
  cityName,
}: {
  artists: readonly ArtistGroup[]
  /** The selected city, or `null` for any city. */
  cityName: string | null
}) {
  return (
    <SectionStack>
      {artists.map((group, index) => (
        <ArtistSection
          key={group.artist.id}
          group={group}
          index={index}
          cityName={cityName}
        />
      ))}
    </SectionStack>
  )
}
