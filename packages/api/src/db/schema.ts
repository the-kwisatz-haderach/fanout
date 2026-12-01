import {
  snakeCase,
  uuid,
  timestamp,
  varchar,
  primaryKey,
  index,
} from 'drizzle-orm/pg-core'

export const genresTable = snakeCase.table('genres', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
})

export const artistGenresTable = snakeCase.table(
  'artist_genres',
  {
    artistId: uuid()
      .references(() => artistsTable.id, { onDelete: 'cascade' })
      .notNull(),
    genreId: uuid()
      .references(() => genresTable.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.artistId, t.genreId] }),
    index().on(t.genreId),
  ],
)

export const artistsTable = snakeCase.table('artists', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
})

export const citiesTable = snakeCase.table('cities', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  /** IANA timezone, e.g. `Europe/Berlin`. See docs/adr/0001-timezone-on-city.md. */
  timezone: varchar({ length: 64 }).notNull(),
})

export const venuesTable = snakeCase.table('venues', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  cityId: uuid()
    .references(() => citiesTable.id)
    .notNull(),
})

export const concertsTable = snakeCase.table('concerts', {
  id: uuid().primaryKey().defaultRandom(),
  artistId: uuid()
    .references(() => artistsTable.id)
    .notNull(),
  addedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  startsAt: timestamp({ withTimezone: true }).notNull(),
  venueId: uuid()
    .references(() => venuesTable.id)
    .notNull(),
})
