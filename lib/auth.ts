import { betterAuth } from "better-auth"
import { pool } from "./db"

function exactOrigin(value?: string) {
  if (!value) return undefined
  try {
    return new URL(value).origin
  } catch {
    return undefined
  }
}

const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined
const deploymentUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : undefined
const v0PreviewFallback = "https://workspace-iashslo2-39d8fd0faaa71a82.v0.build"
const runtimeURL = process.env.V0_RUNTIME_URL
  ?? (process.env.NODE_ENV === "development" ? v0PreviewFallback : undefined)
const baseURL = process.env.BETTER_AUTH_URL
  ?? productionUrl
  ?? deploymentUrl
  ?? runtimeURL

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must contain at least 32 characters")
}

const developmentOrigins = [
  "http://localhost:3000",
  runtimeURL,
  process.env.V0_DEV_APP_URL,
  process.env.V0_BUILD_URL,
  process.env.V0_SANDBOX_URL,
].map(exactOrigin).filter((origin): origin is string => Boolean(origin))

const productionOrigins = [productionUrl, deploymentUrl]
  .map(exactOrigin)
  .filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  database: pool,
  baseURL,
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  trustedOrigins: [...new Set([
    ...(process.env.NODE_ENV === "development" ? developmentOrigins : []),
    ...(process.env.NODE_ENV === "production" ? productionOrigins : []),
  ])],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})
