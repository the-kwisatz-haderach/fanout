/**
 * `value`, or a thrown error naming what is missing. For lookups the code
 * guarantees but the type can't, like the row an insert `.returning()` gives back.
 */
export function defined<T>(value: T | undefined, what: string): T {
  if (value === undefined) {
    throw new Error(`Expected ${what} to be defined`)
  }
  return value
}
