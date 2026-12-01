import { NextResponse } from "next/server"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"
import { errorResponse, forbiddenResponse, unauthorizedResponse } from "@/lib/errors"
import { isSameOriginRequest } from "@/lib/http"
import { deleteRecord } from "@/lib/records"
import { readRecordId } from "@/lib/validation"

export const runtime = "nodejs"

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()
    const { id } = await params
    return NextResponse.json(await deleteRecord(readRecordId(id), { id: user.id, email: user.email }))
  } catch (error) {
    return errorResponse(error)
  }
}
