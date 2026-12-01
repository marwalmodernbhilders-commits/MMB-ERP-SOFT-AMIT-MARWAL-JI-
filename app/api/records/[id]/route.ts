import { NextResponse } from "next/server"
import { errorResponse } from "@/lib/errors"
import { isSameOriginRequest } from "@/lib/http"
import { deleteRecord, PUBLIC_ACTOR } from "@/lib/records"
import { readRecordId } from "@/lib/validation"

export const runtime = "nodejs"

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const { id } = await params
    return NextResponse.json(await deleteRecord(readRecordId(id), PUBLIC_ACTOR))
  } catch (error) {
    return errorResponse(error)
  }
}
