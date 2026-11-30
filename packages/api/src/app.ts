import Fastify, {
  type FastifyInstance,
  type FastifyServerOptions,
} from 'fastify'
import { getAllConcerts } from './db/concerts.ts'

export function app(options: FastifyServerOptions): FastifyInstance {
  const fastify = Fastify(options)

  fastify.get('/concerts', async function (request, reply) {
    const concerts = await getAllConcerts()
    reply.send({ concerts })
  })

  return fastify
}
