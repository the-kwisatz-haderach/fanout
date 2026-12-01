# Timezones live on City

A Concert's start time and Day are in its Venue's local time (see `GLOSSARY.md`). Each City stores an IANA timezone (e.g. `Europe/Berlin`), and its Venues use that timezone. Start times are stored and sent as instants, and local times and Days are computed from the instant and the City's timezone.

## Considered Options

- **Timezone on Venue:** more precise in theory, but every Venue in a City would repeat the same value. Cities that span timezones are rare enough to handle if they ever come up.
- **UTC offset only, in the start time string** (`2027-03-01T20:00:00+01:00`): simple to format, but an offset isn't a timezone. Offsets change with daylight saving time, so you can't compute Days or compare Concerts against Your City from offsets alone.

## Consequences

- A Concert's Day, e.g. which day heading it appears under when browsing, is computed in its Venue's City's timezone, not UTC. A Concert at 00:30 belongs to the Day it starts on locally.
- Every City needs a timezone before it can hold Venues. Adding one is a database migration.
- Days are calendar dates (e.g. `2027-03-04`), not instants. Two Concerts on the same local Day in different Cities start at different instants, so a midnight instant can't identify a Day.
- Date Ranges, and whether a Concert is Upcoming, count from today in each Venue's own timezone, not the Visitor's. Server and browser then agree without knowing where the Visitor is, and it still works when Your City is none. The cost: near midnight, a Visitor may see a Concert as still Upcoming when it is already the next day where the Visitor is.
