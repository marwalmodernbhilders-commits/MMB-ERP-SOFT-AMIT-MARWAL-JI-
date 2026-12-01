import { NextResponse } from "next/server"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"
import { errorResponse, forbiddenResponse, unauthorizedResponse } from "@/lib/errors"
import { isSameOriginRequest, readJson } from "@/lib/http"
import { listRecords, saveRecord } from "@/lib/records"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()
    const rows = await listRecords(new URL(request.url).searchParams)
    return NextResponse.json(rows, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()
    const result = await saveRecord(await readJson(request), { id: user.id, email: user.email })
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}
