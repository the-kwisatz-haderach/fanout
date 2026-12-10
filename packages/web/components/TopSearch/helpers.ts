import type { SearchOption } from '@fanout/shared'
import { plural, venueLabel } from '@fanout/shared'

export function optionLabel(option: SearchOption): string {
  return option.kind === 'venue' ? venueLabel(option.item) : option.item.name
}

export function listStatus(count: number): string {
  if (count === 0) return 'No matches.'
  return `${plural(count, 'match', 'matches')}. Use the arrow keys to choose, Enter to select.`
}

/** Scrolls to an artist's section and moves focus to its heading. False if it isn't shown. */
export function scrollToArtist(artistId: string): boolean {
  const heading = document.getElementById(`artist-${artistId}`)
  if (!heading) return false
  heading.setAttribute('tabindex', '-1')
  heading.focus({ preventScroll: true })
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  heading.scrollIntoView({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  })
  return true
}
