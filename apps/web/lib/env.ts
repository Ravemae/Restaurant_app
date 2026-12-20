import { z } from "zod"

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  NEXT_PUBLIC_BRAND_NAME: z.string().trim().optional(),
  BETTER_AUTH_SECRET: z.string().trim().optional(),
  BETTER_AUTH_URL: z.string().trim().url().optional(),
  GOOGLE_CLIENT_ID: z.string().trim().optional(),
  GOOGLE_CLIENT_SECRET: z.string().trim().optional(),
  FLW_PUBLIC_KEY: z.string().trim().optional(),
  FLW_SECRET_KEY: z.string().trim().optional(),
  FLW_SECRET_HASH: z.string().trim().optional(),
  FLW_API_VERSION: z.enum(["v3", "v4"]).default("v3"),
  RESEND_API_KEY: z.string().trim().optional(),
  RESEND_FROM_EMAIL: z.string().trim().optional(),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_BRAND_NAME: process.env.NEXT_PUBLIC_BRAND_NAME,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET || undefined,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || undefined,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || undefined,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || undefined,
    FLW_PUBLIC_KEY: process.env.FLW_PUBLIC_KEY || undefined,
    FLW_SECRET_KEY: process.env.FLW_SECRET_KEY || undefined,
    FLW_SECRET_HASH: process.env.FLW_SECRET_HASH || undefined,
    FLW_API_VERSION: process.env.FLW_API_VERSION || undefined,
    RESEND_API_KEY: process.env.RESEND_API_KEY || undefined,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL || undefined,
  })
}

export function getAuthSecret(): string {
  const env = getServerEnv()
  if (env.BETTER_AUTH_SECRET && env.BETTER_AUTH_SECRET.length >= 32) {
    return env.BETTER_AUTH_SECRET
  }
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build"
  if (env.NODE_ENV === "production" && !isBuildPhase) {
    throw new Error(
      "BETTER_AUTH_SECRET (at least 32 chars) is required in production."
    )
  }
  return "dev-only-better-auth-secret-change-in-production-32chars"
}
