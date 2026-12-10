import { SectionStack } from "./section-stack";

const SECTIONS = 6;
const ROWS = 6;

/** Loading placeholder shaped like artist sections, so results replace it in place. */
export function ResultsPlaceholder() {
  return (
    <SectionStack busy>
      <p className="sr-only" role="status">
        Loading concerts…
      </p>
      {Array.from({ length: SECTIONS }, (_, section) => (
        <div
          key={section}
          aria-hidden
          className="animate-pulse border-t-4 border-bone/20 pt-3 motion-reduce:animate-none"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div className="h-9 w-80 max-w-full bg-bone/10" />
            <div className="h-4 w-64 max-w-full bg-bone/10" />
          </div>
          <div className="mt-3 divide-y divide-bone/15">
            {Array.from({ length: ROWS }, (_, row) => (
              <div key={row} className="flex items-start gap-2 py-2">
                <div className="grid flex-1 grid-cols-[7rem_1fr] gap-x-3 lg:grid-cols-[7.5rem_1fr]">
                  <div className="h-6 bg-bone/10" />
                  <div className="h-16 bg-bone/10 lg:h-6" />
                </div>
                <div className="h-6 w-28 bg-bone/10" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </SectionStack>
  );
}
