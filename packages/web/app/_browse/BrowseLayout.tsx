'use client'

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { savedFilterPanelCollapsed } from '../../lib/deviceStore/deviceStore'

/** Tailwind's `md` breakpoint: at and above it the panel sits beside the results. */
const DESKTOP = '(min-width: 48rem)'

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

/**
 * The yellow filter panel beside the main results area. Shared by the live page and
 * its loading fallback so nothing jumps when results arrive.
 *
 * Below the desktop breakpoint the panel collapses into a yellow bar summarising the
 * active filters; tapping it opens a full-screen sheet. The sheet shows the very same
 * `panel` controls: they render in exactly one place at a time (the sheet while it's
 * open, else the side panel), so there are no duplicate controls or ids.
 *
 * At and above the desktop breakpoint the side panel can collapse into a narrow rail
 * holding only its expand button and the count of filters on, so the results get the
 * width. The choice is saved on the device; the server render shows the panel expanded.
 */
export function BrowseLayout({
  panel,
  summary,
  activeFilterCount,
  results,
}: {
  panel?: ReactNode
  /** Short phrases for the active filters, shown on the phone bar. Absent while loading. */
  summary?: readonly string[]
  /** How many filters are on, shown on the collapsed side panel. Absent while loading. */
  activeFilterCount?: number
  results: ReactNode
}) {
  const id = useId()
  const [sheetOpen, setSheetOpen] = useState(false)
  const sheetRef = useRef<HTMLDialogElement>(null)
  const barRef = useRef<HTMLButtonElement>(null)
  const sheetBodyRef = useRef<HTMLDivElement>(null)
  const collapsed = useSyncExternalStore(
    savedFilterPanelCollapsed.subscribe,
    savedFilterPanelCollapsed.read,
    () => false,
  )
  // Only a visitor's own toggle animates; a saved collapse applies at once on load.
  const [animate, setAnimate] = useState(false)

  function toggleCollapsed() {
    setAnimate(true)
    savedFilterPanelCollapsed.write(!collapsed)
  }

  useEffect(() => {
    if (!sheetOpen) return
    sheetRef.current?.showModal()
    // Each opening starts at the top, not where the last one was scrolled to (only
    // possible once the dialog is shown).
    sheetBodyRef.current?.scrollTo(0, 0)
  }, [sheetOpen])

  // If the screen grows to desktop while the sheet is open, the side panel takes over.
  useEffect(() => {
    if (!sheetOpen) return
    const desktop = window.matchMedia(DESKTOP)
    const onChange = () => desktop.matches && sheetRef.current?.close()
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [sheetOpen])

  function onSheetClose() {
    setSheetOpen(false)
    barRef.current?.focus()
  }

  return (
    <>
      <div data-filter-bar className="bg-process text-ink md:hidden">
        <button
          ref={barRef}
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          disabled={panel === undefined}
          className={`flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left ${focusRing} focus-visible:-outline-offset-4`}
        >
          <span className="font-display text-2xl leading-none font-extrabold tracking-wide uppercase">
            Filters
          </span>
          <span className="min-w-0 flex-1 text-sm leading-snug font-semibold text-pretty">
            {summary ? (
              <>
                <span className="sr-only">: </span>
                {summary.join(' · ')}
              </>
            ) : (
              <span
                aria-hidden
                className="block h-4 w-32 animate-pulse bg-ink/15 motion-reduce:animate-none"
              />
            )}
          </span>
          <span className="shrink-0 border-2 border-ink px-2 py-0.5 text-sm font-bold uppercase">
            Edit
          </span>
        </button>
      </div>

      <dialog
        ref={sheetRef}
        aria-labelledby={`${id}-sheet-heading`}
        onClose={onSheetClose}
        className="m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-process p-0 text-ink backdrop:bg-ink/70 open:flex open:flex-col md:hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-3">
          <h2
            id={`${id}-sheet-heading`}
            className="font-display text-3xl leading-none font-extrabold tracking-wide uppercase"
          >
            Filters
          </h2>
          <button
            type="button"
            onClick={() => sheetRef.current?.close()}
            className={`flex min-h-10 items-center gap-2 px-2 font-bold uppercase ${focusRing}`}
          >
            Close
            <span aria-hidden className="text-2xl leading-none">
              ×
            </span>
          </button>
        </div>
        <div
          ref={sheetBodyRef}
          className="flex-1 space-y-8 overflow-y-auto overscroll-contain p-6"
        >
          {sheetOpen && panel}
        </div>
        <div className="border-t-2 border-ink p-4">
          <button
            type="button"
            onClick={() => sheetRef.current?.close()}
            className={`h-12 w-full bg-ink font-display text-xl font-extrabold tracking-wide text-process uppercase ${focusRing}`}
          >
            Show results
          </button>
        </div>
      </dialog>

      <aside
        aria-label="Filters"
        className={`hidden shrink-0 overflow-hidden bg-process text-ink md:block ${collapsed ? 'md:w-14' : 'md:w-72'} ${animate ? 'transition-[width] duration-300 ease-out motion-reduce:transition-none' : ''}`}
      >
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!collapsed}
          aria-controls={`${id}-panel`}
          disabled={panel === undefined}
          className={`flex items-center gap-3 font-display leading-none font-extrabold tracking-wide uppercase ${focusRing} -outline-offset-4 ${
            collapsed
              ? 'w-14 flex-col px-2 py-6 text-2xl'
              : 'w-72 justify-between px-6 pt-6 text-xl'
          }`}
        >
          <span className={collapsed ? '[writing-mode:vertical-rl]' : ''}>
            Filters
          </span>
          {collapsed && activeFilterCount !== undefined && (
            <span className="flex flex-col items-center gap-1 font-sans text-xs font-bold tracking-normal">
              <span className="flex size-7 items-center justify-center bg-ink text-sm text-process">
                {activeFilterCount}
              </span>
              <span className="sr-only">
                {activeFilterCount === 1 ? 'filter' : 'filters'}
              </span>
              <span className="[writing-mode:vertical-rl]">on</span>
            </span>
          )}
          <span aria-hidden className="text-2xl">
            {collapsed ? '»' : '«'}
          </span>
        </button>
        <div
          id={`${id}-panel`}
          inert={collapsed}
          className={`w-72 space-y-8 p-6 ${collapsed ? 'invisible' : ''} ${animate ? 'transition-[visibility] duration-300 motion-reduce:transition-none' : ''}`}
        >
          {!sheetOpen && panel}
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 mb-8 md:px-6 md:mb-16">
        {results}
      </main>
    </>
  )
}
