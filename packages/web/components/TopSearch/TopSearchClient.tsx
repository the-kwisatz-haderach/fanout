'use client'

import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import type { BrowseQuery } from '@fanout/shared'
import {
  artistShownAnnouncement,
  searchAction,
  searchOptions,
  topSearch,
  type SearchCatalog,
  type SearchOption,
} from '@fanout/shared'
import { useBrowseQueryParams } from '@/hooks/useBrowseQueryParams'
import { useUpdateQueryParam } from '@/hooks/useUpdateQueryParam'
import { listStatus, optionLabel, scrollToArtist } from './helpers'

const GROUPS = [
  { kind: 'artist', heading: 'Artists' },
  { kind: 'genre', heading: 'Genres' },
  { kind: 'venue', heading: 'Venues' },
] as const

export function ConnectedTopSearch(props: {
  catalog: SearchCatalog
  className?: string
  disabled?: boolean
}) {
  const query = useBrowseQueryParams()
  const { setParam } = useUpdateQueryParam()
  return <TopSearchView {...props} query={query} setParam={setParam} />
}

export function TopSearchView({
  catalog,
  className,
  disabled = false,
  setParam,
  query,
}: {
  catalog: SearchCatalog
  className?: string
  disabled?: boolean
  setParam?: (key: string, value: string | string[]) => void
  query: BrowseQuery
}) {
  const id = useId()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [announcement, setAnnouncement] = useState('')

  const result = useMemo(() => topSearch(catalog, text), [catalog, text])
  const options = searchOptions(result)
  const showList = open && text.trim() !== ''
  const activeOption = showList ? options[active] : undefined
  const optionId = (option: SearchOption) =>
    `${id}-${option.kind}-${option.item.id}`

  function close() {
    setText('')
    setOpen(false)
    setActive(0)
  }

  /** Carries out what the browse module decides choosing the option does. */
  function choose(option: SearchOption) {
    close()
    const action = searchAction(option, query)
    switch (action.kind) {
      case 'filter-genre':
        setParam?.('genreIds', action.genreIds)
        setAnnouncement(action.announcement)
        break
      case 'filter-venue':
        setParam?.('venueId', action.venueId)
        setAnnouncement(action.announcement)
        break
      case 'show-artist': {
        // Commit synchronously so the artist's section exists before scrolling to it.
        flushSync(() => {
          if (action.add) setParam?.('artistIds', action.artistIds)
          if (query.grouping !== 'artist') setParam?.('grouping', 'artist')
        })
        setAnnouncement(
          artistShownAnnouncement(action, scrollToArtist(action.artist.id)),
        )
        break
      }
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!showList) {
        setOpen(true)
        return
      }
      if (options.length === 0) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + options.length) % options.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (activeOption) choose(activeOption)
    } else if (event.key === 'Escape') {
      if (showList) event.preventDefault()
      close()
    }
  }

  return (
    <div
      role="search"
      className="relative order-last w-full md:order-none md:w-auto md:max-w-md md:flex-1"
    >
      <label htmlFor={`${id}-input`} className="sr-only">
        Search artists, genres or venues
      </label>
      <input
        id={`${id}-input`}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={
          activeOption ? optionId(activeOption) : undefined
        }
        aria-describedby={`${id}-status`}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setOpen(true)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        placeholder="Search artists, genres or venues"
        disabled={disabled}
        className={`${className} w-full placeholder:text-bone/60`}
      />
      <p id={`${id}-status`} role="status" className="sr-only">
        {showList ? listStatus(options.length) : announcement}
      </p>

      <div
        id={`${id}-list`}
        role="listbox"
        aria-label="Search results"
        hidden={!showList}
        className="absolute inset-x-0 top-full z-20 mt-1 max-h-[70vh] overflow-y-auto border-2 border-ink bg-process text-ink shadow-[4px_4px_0_0_#1C1C1E]"
      >
        {options.length === 0 ? (
          <p className="px-3 py-3 font-semibold">
            No matches for “{text.trim()}”.
          </p>
        ) : (
          GROUPS.map(({ kind, heading }) => {
            const inGroup = options.filter((option) => option.kind === kind)
            if (inGroup.length === 0) return null
            return (
              <div
                key={kind}
                role="group"
                aria-labelledby={`${id}-${kind}-heading`}
              >
                <p
                  id={`${id}-${kind}-heading`}
                  role="presentation"
                  className="border-t-2 border-ink px-3 pt-2 pb-1 text-xs font-bold tracking-widest uppercase first:border-t-0"
                >
                  {heading}
                </p>
                {inGroup.map((option) => {
                  const isActive = option === activeOption
                  return (
                    <div
                      key={option.item.id}
                      id={optionId(option)}
                      role="option"
                      aria-selected={isActive}
                      // Keep focus in the input so the list stays open.
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(option)}
                      onMouseMove={() => setActive(options.indexOf(option))}
                      className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2 font-semibold ${
                        isActive ? 'bg-ink text-process' : ''
                      }`}
                    >
                      <span className="min-w-0 break-words">
                        {optionLabel(option)}
                      </span>
                      <span className="shrink-0 text-xs font-bold tracking-wide uppercase">
                        {searchAction(option, query).label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
