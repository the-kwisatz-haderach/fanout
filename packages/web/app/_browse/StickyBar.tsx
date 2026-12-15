import type { ReactNode } from 'react'

export function StickyBar({ children }: { children?: ReactNode }) {
  return (
    <div className="sticky top-0 z-10 -mx-4 mb-6 flex min-h-8 flex-wrap items-center gap-x-6 gap-y-2 border-b border-bone/20 bg-ink px-4 py-2 md:py-4 md:-mx-6 md:px-6">
      {children}
    </div>
  )
}
