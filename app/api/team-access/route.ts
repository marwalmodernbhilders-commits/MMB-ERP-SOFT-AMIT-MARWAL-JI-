import { asc, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { getAuthenticatedUser, getTeamRole, normalizeEmail } from "@/lib/authz"
import { db } from "@/lib/db"
import { teamAccess } from "@/lib/db/schema"
import { errorResponse, forbiddenResponse, unauthorizedResponse } from "@/lib/errors"
import { isSameOriginRequest, readJson } from "@/lib/http"
import { isValidEmail } from "@/lib/validation"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if ((await getTeamRole(user)) !== "admin") return forbiddenResponse()
    const members = await db.select({ email: teamAccess.email, created: teamAccess.created })
      .from(teamAccess)
      .orderBy(asc(teamAccess.email))
    return NextResponse.json(members, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if ((await getTeamRole(user)) !== "admin") return forbiddenResponse()
    const input = await readJson(request) as { email?: unknown }
    if (typeof input.email !== "string") return NextResponse.json({ error: "Enter a valid work email" }, { status: 400 })
    const email = normalizeEmail(input.email)
    if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid work email" }, { status: 400 })
    if (email === normalizeEmail(process.env.ERP_ADMIN_EMAIL ?? "")) {
      return NextResponse.json({ error: "The administrator already has access" }, { status: 409 })
    }

    const [member] = await db.insert(teamAccess).values({
      email,
      role: "member",
      invited_by_user_id: user.id,
    }).onConflictDoNothing().returning({ email: teamAccess.email, created: teamAccess.created })
    if (!member) return NextResponse.json({ error: "This email already has access" }, { status: 409 })
    return NextResponse.json(member, { status: 201, headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if ((await getTeamRole(user)) !== "admin") return forbiddenResponse()
    const email = normalizeEmail(new URL(request.url).searchParams.get("email") ?? "")
    if (!isValidEmail(email) || email === normalizeEmail(process.env.ERP_ADMIN_EMAIL ?? "")) {
      return NextResponse.json({ error: "Invalid team email" }, { status: 400 })
    }
    const [removed] = await db.delete(teamAccess).where(eq(teamAccess.email, email)).returning({ email: teamAccess.email })
    if (!removed) return NextResponse.json({ error: "Team email not found" }, { status: 404 })
    return NextResponse.json({ email: removed.email })
  } catch (error) {
    return errorResponse(error)
  }
}
