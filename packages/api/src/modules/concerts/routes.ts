import type { FastifyPluginCallback } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import type { ConcertsRepository } from './repository.ts'
import { ConcertResponse, BrowseQuery } from '@fanout/shared'

export const concertsRoutes: FastifyPluginCallback<{
  concerts: ConcertsRepository
}> = (fastify, { concerts }, done) => {
  fastify.withTypeProvider<ZodTypeProvider>().route({
    method: 'GET',
    url: '/',
    schema: {
      querystring: BrowseQuery.partial(),
      response: {
        200: ConcertResponse,
      },
    },
    handler: async (req) => ({ concerts: await concerts.find(req.query) }),
  })
  done()
}
