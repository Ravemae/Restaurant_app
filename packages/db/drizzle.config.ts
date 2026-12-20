import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "drizzle-kit"

const rootEnvLocal = resolve(process.cwd(), "../../.env.local")
if (existsSync(rootEnvLocal) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(rootEnvLocal)
}

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL_DIRECT ??
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/restaurant",
  },
  strict: true,
  verbose: true,
})
