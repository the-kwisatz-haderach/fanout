'use client'

import type { Concert } from '@fanout/shared'
import { fullStart } from '../../lib/format/format'
import { useInterestedConcert } from './useInterestedConcert'

/**
 * Toggle for whether the visitor is interested in a concert (their shortlist). The visible
 * word stays "Interested" so the accessible name contains it; being interested is shown by
 * reversed type and a tick, and announced through `aria-pressed`.
 */
export function InterestedToggle({ concert }: { concert: Concert }) {
  const { interested, toggle } = useInterestedConcert(concert.id)

  return (
    <button
      type="button"
      aria-pressed={interested}
      aria-label={`Interested in ${concert.artist.name}, ${fullStart(concert)}`}
      onClick={toggle}
      className={`mb-2 flex shrink-0 sm:mt-2 sm:mb-0 items-center gap-1 border border-bone px-1.5 py-0.5 text-xs font-semibold tracking-widest uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-process ${
        interested ? 'bg-bone text-ink' : 'text-bone/80 hover:text-bone'
      }`}
    >
      <span aria-hidden className="w-2.5 text-center">
        {interested ? '✓' : '+'}
      </span>
      Interested
    </button>
  )
}
