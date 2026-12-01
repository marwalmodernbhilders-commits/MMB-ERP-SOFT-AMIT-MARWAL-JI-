import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"
import { db } from "@/lib/db"
import { drawingImages } from "@/lib/db/schema"
import { AppError, errorResponse, forbiddenResponse, unauthorizedResponse } from "@/lib/errors"
import { WORKSPACE_ID } from "@/lib/records"
import { readRecordId } from "@/lib/validation"

export const runtime = "nodejs"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()
    const { id: rawId } = await params
    const imageId = readRecordId(rawId)
    const [image] = await db.select({
      fileName: drawingImages.file_name,
      mimeType: drawingImages.mime_type,
      data: drawingImages.data,
    }).from(drawingImages).where(and(
      eq(drawingImages.workspace_id, WORKSPACE_ID),
      eq(drawingImages.id, imageId),
    )).limit(1)
    if (!image) throw new AppError("Image not found", 404)

    const body = new ArrayBuffer(image.data.byteLength)
    new Uint8Array(body).set(image.data)
    return new Response(body, {
      headers: {
        "Content-Type": image.mimeType,
        "Content-Length": String(image.data.byteLength),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(image.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    return errorResponse(error)
  }
}
