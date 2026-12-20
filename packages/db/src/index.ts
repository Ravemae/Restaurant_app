import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

import { getDbEnv } from "./env"
import * as schema from "./schema/index"

export type Database = ReturnType<typeof createDbClient>

function createDbClient() {
  const { DATABASE_URL } = getDbEnv()
  // prepare: false is required for transaction-mode poolers (e.g. Neon/Supabase PgBouncer).
  const client = postgres(DATABASE_URL, {
    max: 1,
    prepare: false,
  })
  return drizzle(client, { schema })
}

const globalForDb = globalThis as unknown as {
  __restaurantDb?: Database
}

/**
 * Returns a cached Drizzle client using the pooled DATABASE_URL.
 * Cached on globalThis in development to avoid exhausting connections on HMR.
 */
export function getDb(): Database {
  if (!globalForDb.__restaurantDb) {
    globalForDb.__restaurantDb = createDbClient()
  }
  return globalForDb.__restaurantDb
}

export * from "./schema/index"
