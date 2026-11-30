import { db } from './index.ts'
import { concertsTable } from './schema.ts'

export const getAllConcerts = () => db.select().from(concertsTable)
