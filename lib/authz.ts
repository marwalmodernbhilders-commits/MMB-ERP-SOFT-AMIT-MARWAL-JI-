import { eq } from "drizzle-orm"
import { auth } from "./auth"
import { db } from "./db"
import { teamAccess, user as authUser } from "./db/schema"

export type AuthenticatedUser = {
  id: string
  email: string
  name: string
}

export type TeamRole = "admin" | "member"

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export async function getAuthenticatedUser(requestHeaders: Headers) {
  const session = await auth.api.getSession({ headers: requestHeaders })
  return session?.user ?? null
}

export async function getTeamRole(user: Pick<AuthenticatedUser, "email">): Promise<TeamRole | null> {
  const email = normalizeEmail(user.email)
  const adminEmail = normalizeEmail(process.env.ERP_ADMIN_EMAIL ?? "")
  if (adminEmail && email === adminEmail) return "admin"

  const [membership] = await db
    .select({ email: teamAccess.email })
    .from(teamAccess)
    .where(eq(teamAccess.email, email))
    .limit(1)

  return membership ? "member" : null
}

export async function canRegisterEmail(value: string) {
  const email = normalizeEmail(value)
  const adminEmail = normalizeEmail(process.env.ERP_ADMIN_EMAIL ?? "")
  if (!email || !adminEmail) return false

  if (email === adminEmail) {
    const [existingAdmin] = await db
      .select({ id: authUser.id })
      .from(authUser)
      .where(eq(authUser.email, adminEmail))
      .limit(1)
    return !existingAdmin
  }

  const [invite] = await db
    .select({ email: teamAccess.email })
    .from(teamAccess)
    .where(eq(teamAccess.email, email))
    .limit(1)

  return Boolean(invite)
}
