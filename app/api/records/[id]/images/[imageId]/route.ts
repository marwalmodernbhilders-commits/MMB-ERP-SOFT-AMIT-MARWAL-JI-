import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { audit, drawingImages } from "@/lib/db/schema"
import { errorResponse } from "@/lib/errors"
import { isSameOriginRequest } from "@/lib/http"
import { PUBLIC_ACTOR, WORKSPACE_ID } from "@/lib/records"
import { readRecordId } from "@/lib/validation"

export const runtime = "nodejs"

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string; imageId: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const { id: rawRecordId, imageId: rawImageId } = await params
    const recordId = readRecordId(rawRecordId)
    const imageId = readRecordId(rawImageId)

    const deleted = await db.transaction(async (tx) => {
      const [image] = await tx.delete(drawingImages).where(and(
        eq(drawingImages.workspace_id, WORKSPACE_ID),
        eq(drawingImages.record_id, recordId),
        eq(drawingImages.id, imageId),
      )).returning({ id: drawingImages.id })
      if (!image) return false
      await tx.insert(audit).values({
        workspace_id: WORKSPACE_ID,
        record_id: recordId,
        actor_user_id: PUBLIC_ACTOR.id,
        actor_email: PUBLIC_ACTOR.email,
        action: "image-delete",
      })
      return true
    })

    if (!deleted) return NextResponse.json({ error: "Image not found" }, { status: 404 })
    return NextResponse.json({ id: imageId })
  } catch (error) {
    return errorResponse(error)
  }
}
