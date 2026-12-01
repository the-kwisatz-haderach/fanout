import {
  ArtistResponse,
  CityResponse,
  GenreResponse,
  VenueResponse,
} from '@fanout/shared'
import type { FastifyPluginCallback } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'

import type { CatalogRepository } from './repository.ts'

/** `GET /artists`, `/genres`, `/venues` and `/cities`. */
export const catalogRoutes: FastifyPluginCallback<{
  catalog: CatalogRepository
}> = (fastify, { catalog }, done) => {
  const routes = fastify.withTypeProvider<ZodTypeProvider>()

  routes.get(
    '/artists',
    { schema: { response: { 200: ArtistResponse } } },
    async () => ({ artists: await catalog.findArtists() }),
  )
  routes.get(
    '/genres',
    { schema: { response: { 200: GenreResponse } } },
    async () => ({ genres: await catalog.findGenres() }),
  )
  routes.get(
    '/venues',
    { schema: { response: { 200: VenueResponse } } },
    async () => ({ venues: await catalog.findVenues() }),
  )
  routes.get(
    '/cities',
    { schema: { response: { 200: CityResponse } } },
    async () => ({ cities: await catalog.findCities() }),
  )
  done()
}
