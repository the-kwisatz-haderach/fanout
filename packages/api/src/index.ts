import { env } from './env.ts'
import { app } from './app.ts'
import { createDatabase, migrateDatabase } from './db/index.ts'

const db = createDatabase(env.DATABASE_URL)
await migrateDatabase(db)

const fastify = app(
  { db },
  {
    logger: {
      level: env.LOG_LEVEL,
      transport: {
        target: 'pino-pretty',
      },
    },
    trustProxy: true,
  },
)

fastify.addHook('onClose', () => db.$client.end())

fastify.listen(
  {
    port: env.PORT,
    host: env.HOST,
  },
  function (err, address) {
    if (err) {
      fastify.log.error(err)
      throw err
    }
    console.log(`Server is now listening on ${address}`)
  },
)
