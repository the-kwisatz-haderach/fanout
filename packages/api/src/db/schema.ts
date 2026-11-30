import { snakeCase, uuid, timestamp, varchar } from 'drizzle-orm/pg-core'

export const genresTable = snakeCase.table('genres', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
})

export const artistsTable = snakeCase.table('artists', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }).notNull(),
  genreId: uuid()
    .references(() => genresTable.id)
    .notNull(),
})

export const concertsTable = snakeCase.table('concerts', {
  id: uuid().primaryKey().defaultRandom(),
  artistId: uuid()
    .references(() => artistsTable.id)
    .notNull(),
  addedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  date: timestamp({ withTimezone: true }).notNull(),
  city: varchar({ length: 255 }).notNull(),
  venue: varchar({ length: 255 }).notNull(),
})
