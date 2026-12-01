import { defineRelations } from 'drizzle-orm'
import {
  artistGenresTable,
  artistsTable,
  citiesTable,
  concertsTable,
  genresTable,
  venuesTable,
} from './schema.ts'

export const relations = defineRelations(
  {
    artists: artistsTable,
    artistGenres: artistGenresTable,
    genres: genresTable,
    cities: citiesTable,
    venues: venuesTable,
    concerts: concertsTable,
  },
  (r) => ({
    concerts: {
      artist: r.one.artists({
        from: r.concerts.artistId,
        to: r.artists.id,
        optional: false,
      }),
      venue: r.one.venues({
        from: r.concerts.venueId,
        to: r.venues.id,
        optional: false,
      }),
    },
    venues: {
      city: r.one.cities({
        from: r.venues.cityId,
        to: r.cities.id,
        optional: false,
      }),
    },
    artists: {
      genres: r.many.genres({
        from: r.artists.id.through(r.artistGenres.artistId),
        to: r.genres.id.through(r.artistGenres.genreId),
      }),
    },
  }),
)
