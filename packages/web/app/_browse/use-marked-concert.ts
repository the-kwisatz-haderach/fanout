"use client";

import { useSyncExternalStore } from "react";
import { toggleMarkedConcert } from "@fanout/shared";
import { savedMarkedConcertIds } from "./device-store";

/**
 * Whether one concert is marked, and a toggle for it. Marked concerts are saved on the
 * device through `savedMarkedConcertIds`; the server render shows every concert unmarked.
 */
export function useMarkedConcert(concertId: string) {
  const marked = useSyncExternalStore(
    savedMarkedConcertIds.subscribe,
    () => savedMarkedConcertIds.read().includes(concertId),
    () => false,
  );

  return {
    marked,
    toggle: () => savedMarkedConcertIds.write(toggleMarkedConcert(savedMarkedConcertIds.read(), concertId)),
  };
}
