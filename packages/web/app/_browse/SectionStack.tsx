import type { ReactNode } from "react";

/** Top-rule inks for result sections, cycled in page order (bone, pink, yellow). */
const TOP_RULES = ["border-bone", "border-pink", "border-process"] as const;

/** The top-rule class for the section at `index` in page order; it divides it from the one above. */
export function topRuleClass(index: number): string {
  return TOP_RULES[index % TOP_RULES.length] ?? TOP_RULES[0];
}

/**
 * Result sections stacked top to bottom, capped at 72rem so a row's details stay
 * close together on a wide screen. Shared by results and their loading placeholder
 * so the page doesn't jump when results arrive.
 */
export function SectionStack({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <div aria-busy={busy || undefined} className="grid max-w-[72rem] gap-y-12">
      {children}
    </div>
  );
}
