import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { z } from "zod"

const dbEnvSchema = z.object({
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid PostgreSQL URL"),
  DATABASE_URL_DIRECT: z
    .string()
    .url("DATABASE_URL_DIRECT must be a valid PostgreSQL URL")
    .optional(),
})

export type DbEnv = z.infer<typeof dbEnvSchema>

function ensureRootEnvLoaded() {
  if (process.env.DATABASE_URL || typeof process.loadEnvFile !== "function") {
    return
  }
  const candidates = [
    resolve(process.cwd(), ".env.local"),
    resolve(process.cwd(), "../../.env.local"),
  ]
  for (const file of candidates) {
    if (existsSync(/*turbopackIgnore: true*/ file)) {
      process.loadEnvFile(file)
      if (process.env.DATABASE_URL) break
    }
  }
}

/**
 * Parses and validates database environment variables at call time so importing
 * schema/types during static builds does not fail when DB secrets are absent.
 */
export function getDbEnv(): DbEnv {
  ensureRootEnvLoaded()

  const parsed = dbEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_URL_DIRECT: process.env.DATABASE_URL_DIRECT || undefined,
  })

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ")
    throw new Error(`Invalid database environment: ${issues}`)
  }

  return parsed.data
}
