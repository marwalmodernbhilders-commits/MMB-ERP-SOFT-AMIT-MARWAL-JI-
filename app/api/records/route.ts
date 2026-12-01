import { NextResponse } from "next/server"
import { errorResponse } from "@/lib/errors"
import { isSameOriginRequest, readJson } from "@/lib/http"
import { listRecords, PUBLIC_ACTOR, saveRecord } from "@/lib/records"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const rows = await listRecords(new URL(request.url).searchParams)
    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const result = await saveRecord(await readJson(request), PUBLIC_ACTOR)
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}
