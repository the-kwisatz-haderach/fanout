/**
 * The only code that touches browser storage. Each saved value is a `SavedValue`,
 * so a signed-in store can implement the same interface later and replace this one
 * without the page changing.
 */

/** A value kept for the visitor between visits. Shaped for `useSyncExternalStore`. */
export interface SavedValue<T> {
  /** The current value. Returns the same reference until the value changes. */
  read: () => T;
  write: (value: T) => void;
  /** Calls `onChange` whenever the value changes, here or in another tab. */
  subscribe: (onChange: () => void) => () => void;
}

/**
 * A value saved in this browser's local storage under `key`. `parse` checks what
 * was stored and returns `null` when it isn't a valid value, in which case
 * `fallback` is used. If storage is unavailable the value lasts for this visit only.
 *
 * A value still stored under `formerKey` is moved to `key` on first use, unless `key`
 * already holds one, so renaming a key keeps what visitors saved.
 */
export function deviceValue<T>(
  key: string,
  fallback: T,
  parse: (stored: unknown) => T | null,
  { formerKey }: { formerKey?: string } = {},
): SavedValue<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cached: T = fallback;
  /** Used when storage throws (blocked, private mode, full). */
  let memory: T | null = null;
  // Deferred to first use: the module is also loaded on the server, which has no storage.
  let formerKeyMoved = false;

  const moveFormerKeyOnce = () => {
    if (formerKeyMoved || formerKey === undefined) return;
    formerKeyMoved = true;
    moveStored(formerKey, key);
  };
  const notify = () => listeners.forEach((listener) => listener());
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) notify();
  };

  return {
    read() {
      moveFormerKeyOnce();
      if (memory !== null) return memory;
      const raw = readRaw(key);
      if (raw !== cachedRaw) {
        cachedRaw = raw;
        cached = decode(raw, parse) ?? fallback;
      }
      return cached;
    },
    write(value) {
      moveFormerKeyOnce();
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        memory = value;
      }
      notify();
    },
    subscribe(onChange) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
  };
}

function moveStored(fromKey: string, toKey: string): void {
  try {
    const stored = localStorage.getItem(fromKey);
    if (stored === null) return;
    if (localStorage.getItem(toKey) === null) localStorage.setItem(toKey, stored);
    localStorage.removeItem(fromKey);
  } catch {
    // Storage is unavailable, so there is nothing to move.
  }
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function decode<T>(raw: string | null, parse: (stored: unknown) => T | null): T | null {
  if (raw === null) return null;
  try {
    return parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

const isStringArray = (stored: unknown): string[] | null =>
  Array.isArray(stored) && stored.every((item) => typeof item === "string") ? stored : null;

/** Ids of Your Artists, in the order the visitor picked them. */
export const savedArtistIds = deviceValue<string[]>("fanout:artist-ids", [], isStringArray);

/**
 * The visitor's filters as last saved, unchecked: `restoreFilters` checks each field
 * against the page's defaults. `null` when nothing is saved or after "Clear filters".
 */
export const savedFilters = deviceValue<unknown>("fanout:filters", null, (stored) => stored);

/** Ids of the concerts the visitor is interested in, in the order they added them. */
export const savedInterestedConcertIds = deviceValue<string[]>(
  "fanout:interested-concert-ids",
  [],
  isStringArray,
  { formerKey: "fanout:marked-concert-ids" },
);

/** Whether the visitor has collapsed the side filter panel. Expanded at first. */
export const savedFilterPanelCollapsed = deviceValue<boolean>(
  "fanout:filter-panel-collapsed",
  false,
  (stored) => (typeof stored === "boolean" ? stored : null),
);
