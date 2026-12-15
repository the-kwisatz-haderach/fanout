import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deviceValue, savedFilterPanelCollapsed } from "./deviceStore";

/** An in-memory stand-in for the browser's `localStorage`. */
class MemoryStorage implements Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  readonly items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

/** Storage that is there to read but refuses writes, as when it is full. */
class FullStorage extends MemoryStorage {
  override setItem(): void {
    throw new DOMException("Storage is full", "QuotaExceededError");
  }
}

const KEY = "test:names";
const isStringArray = (stored: unknown): string[] | null =>
  Array.isArray(stored) && stored.every((item) => typeof item === "string") ? stored : null;
const savedNames = (options?: { formerKey?: string }) =>
  deviceValue<string[]>(KEY, [], isStringArray, options);

let storage: MemoryStorage;
let fakeWindow: EventTarget;

function storageEvent(key: string): Event {
  return Object.assign(new Event("storage"), { key });
}

beforeEach(() => {
  storage = new MemoryStorage();
  fakeWindow = new EventTarget();
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("window", fakeWindow);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("read", () => {
  it("uses the fallback when nothing is stored", () => {
    expect(savedNames().read()).toEqual([]);
  });

  it("uses the fallback when the stored value isn't JSON", () => {
    storage.setItem(KEY, "not json");
    expect(savedNames().read()).toEqual([]);
  });

  it("uses the fallback when parse rejects the stored value", () => {
    storage.setItem(KEY, JSON.stringify([1, 2]));
    expect(savedNames().read()).toEqual([]);
  });

  it("returns the stored value", () => {
    storage.setItem(KEY, JSON.stringify(["a", "b"]));
    expect(savedNames().read()).toEqual(["a", "b"]);
  });

  it("returns the same reference until the stored value changes", () => {
    const names = savedNames();
    names.write(["a"]);
    const first = names.read();

    expect(names.read()).toBe(first);

    names.write(["a", "b"]);
    const second = names.read();
    expect(second).not.toBe(first);
    expect(second).toEqual(["a", "b"]);
  });
});

describe("write", () => {
  it("stores the value as JSON", () => {
    savedNames().write(["a"]);
    expect(storage.getItem(KEY)).toBe(JSON.stringify(["a"]));
  });

  it("keeps the value for this visit when storage throws", () => {
    vi.stubGlobal("localStorage", new FullStorage());
    const names = savedNames();

    names.write(["a"]);

    expect(names.read()).toEqual(["a"]);
  });
});

describe("formerKey", () => {
  const FORMER_KEY = "test:old-names";

  it("moves a value under the former key to the key on first use", () => {
    storage.setItem(FORMER_KEY, JSON.stringify(["a"]));

    expect(savedNames({ formerKey: FORMER_KEY }).read()).toEqual(["a"]);
    expect(storage.getItem(KEY)).toBe(JSON.stringify(["a"]));
    expect(storage.getItem(FORMER_KEY)).toBeNull();
  });

  it("keeps the key's own value, and removes the former key", () => {
    storage.setItem(FORMER_KEY, JSON.stringify(["old"]));
    storage.setItem(KEY, JSON.stringify(["new"]));

    expect(savedNames({ formerKey: FORMER_KEY }).read()).toEqual(["new"]);
    expect(storage.getItem(FORMER_KEY)).toBeNull();
  });

  it("moves the former key on a first write, too", () => {
    storage.setItem(FORMER_KEY, JSON.stringify(["old"]));

    savedNames({ formerKey: FORMER_KEY }).write(["new"]);

    expect(storage.getItem(KEY)).toBe(JSON.stringify(["new"]));
    expect(storage.getItem(FORMER_KEY)).toBeNull();
  });
});

describe("subscribe", () => {
  it("notifies subscribers of a write", () => {
    const names = savedNames();
    const onChange = vi.fn();
    names.subscribe(onChange);

    names.write(["a"]);

    expect(onChange).toHaveBeenCalledOnce();
  });

  it("notifies subscribers when another tab changes this key", () => {
    const onChange = vi.fn();
    savedNames().subscribe(onChange);

    fakeWindow.dispatchEvent(storageEvent(KEY));

    expect(onChange).toHaveBeenCalledOnce();
  });

  it("doesn't notify subscribers when another tab changes another key", () => {
    const onChange = vi.fn();
    savedNames().subscribe(onChange);

    fakeWindow.dispatchEvent(storageEvent("test:other"));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("stops notifying a subscriber once it unsubscribes", () => {
    const onChange = vi.fn();
    const unsubscribe = savedNames().subscribe(onChange);

    unsubscribe();
    fakeWindow.dispatchEvent(storageEvent(KEY));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes the window listener only when the last subscriber unsubscribes", () => {
    const removeEventListener = vi.spyOn(fakeWindow, "removeEventListener");
    const names = savedNames();
    const unsubscribeFirst = names.subscribe(vi.fn());
    const unsubscribeSecond = names.subscribe(vi.fn());

    unsubscribeFirst();
    expect(removeEventListener).not.toHaveBeenCalled();

    unsubscribeSecond();
    expect(removeEventListener).toHaveBeenCalledExactlyOnceWith("storage", expect.any(Function));
  });
});

describe("savedFilterPanelCollapsed", () => {
  it("starts expanded for a first-time visitor", () => {
    expect(savedFilterPanelCollapsed.read()).toBe(false);
  });

  it("remembers that the visitor collapsed the panel", () => {
    savedFilterPanelCollapsed.write(true);
    expect(savedFilterPanelCollapsed.read()).toBe(true);
    savedFilterPanelCollapsed.write(false);
    expect(savedFilterPanelCollapsed.read()).toBe(false);
  });

  it("reads a collapse saved on an earlier visit", () => {
    storage.setItem("fanout:filter-panel-collapsed", JSON.stringify(true));
    expect(savedFilterPanelCollapsed.read()).toBe(true);
  });

  it("stays expanded when the stored value isn't a boolean", () => {
    storage.setItem("fanout:filter-panel-collapsed", JSON.stringify("yes"));
    expect(savedFilterPanelCollapsed.read()).toBe(false);
  });
});
