import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to connect the ERP to Neon")
}

const globalForDb = globalThis as typeof globalThis & { erpPool?: Pool }

export const pool = globalForDb.erpPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
  allowExitOnIdle: process.env.NODE_ENV !== "production",
})

if (process.env.NODE_ENV !== "production") globalForDb.erpPool = pool

export const db = drizzle(pool, { schema })
