import Fastify, {
  type FastifyInstance,
  type FastifyServerOptions,
} from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'

import type { Database } from './db/index.ts'
import { createCatalogRepository } from './modules/catalog/repository.ts'
import { catalogRoutes } from './modules/catalog/routes.ts'
import { createConcertsRepository } from './modules/concerts/repository.ts'
import { concertsRoutes } from './modules/concerts/routes.ts'

export interface AppDependencies {
  db: Database
}

export function app(
  { db }: AppDependencies,
  options: FastifyServerOptions,
): FastifyInstance {
  const fastify = Fastify(options)

  // Add schema validator and serializer
  fastify.setValidatorCompiler(validatorCompiler)
  fastify.setSerializerCompiler(serializerCompiler)

  fastify.register(concertsRoutes, {
    prefix: '/concerts',
    concerts: createConcertsRepository(db),
  })
  fastify.register(catalogRoutes, { catalog: createCatalogRepository(db) })

  return fastify
}
