import type { FastifyPluginAsync } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import type { ConcertsRepository } from './repository.ts'
import { ConcertResponse } from '@fanout/shared'

export const concertsRoutes: FastifyPluginAsync<{
  concerts: ConcertsRepository
}> = async (fastify, { concerts }) => {
  fastify.withTypeProvider<ZodTypeProvider>().route({
    method: 'GET',
    url: '/',
    schema: {
      response: {
        200: ConcertResponse,
      },
    },
    handler: async () => ({ concerts: await concerts.findAll() }),
  })
}
