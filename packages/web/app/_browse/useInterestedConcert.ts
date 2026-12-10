'use client'

import { useSyncExternalStore } from 'react'
import { toggleInterestedConcert } from '@fanout/shared'
import { savedInterestedConcertIds } from '../../lib/deviceStore/device-store'

/**
 * Whether the visitor is interested in one concert, and a toggle for it. The list is saved
 * on the device through `savedInterestedConcertIds`; the server render shows no concert
 * as interested.
 */
export function useInterestedConcert(concertId: string) {
  const interested = useSyncExternalStore(
    savedInterestedConcertIds.subscribe,
    () => savedInterestedConcertIds.read().includes(concertId),
    () => false,
  )

  return {
    interested,
    toggle: () =>
      savedInterestedConcertIds.write(
        toggleInterestedConcert(savedInterestedConcertIds.read(), concertId),
      ),
  }
}
