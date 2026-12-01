import { createHash } from "node:crypto"
import { and, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"
import { db } from "@/lib/db"
import { audit, drawingImages, records } from "@/lib/db/schema"
import { AppError, errorResponse, forbiddenResponse, unauthorizedResponse } from "@/lib/errors"
import { isSameOriginRequest, readBytes } from "@/lib/http"
import { WORKSPACE_ID } from "@/lib/records"
import { readRecordId, safeImageName, validImageSignature } from "@/lib/validation"

export const runtime = "nodejs"
const MAX_IMAGE_BYTES = 1_048_576
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"])

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()
    const { id: rawId } = await params
    const recordId = readRecordId(rawId)
    const [drawing] = await db.select({ id: records.id })
      .from(records)
      .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, recordId), eq(records.kind, "Drawings")))
      .limit(1)
    if (!drawing) throw new AppError("Drawing not found", 404)

    const images = await db.select({
      id: drawingImages.id,
      fileName: drawingImages.file_name,
      mimeType: drawingImages.mime_type,
      bytes: drawingImages.bytes,
      created: drawingImages.created,
    }).from(drawingImages).where(and(
      eq(drawingImages.workspace_id, WORKSPACE_ID),
      eq(drawingImages.record_id, recordId),
    )).orderBy(drawingImages.id)

    return NextResponse.json(images, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 })
    const user = await getAuthenticatedUser(request.headers)
    if (!user) return unauthorizedResponse()
    if (!(await getTeamRole(user))) return forbiddenResponse()

    const { id: rawId } = await params
    const recordId = readRecordId(rawId)
    const [drawing] = await db.select({ id: records.id })
      .from(records)
      .where(and(eq(records.workspace_id, WORKSPACE_ID), eq(records.id, recordId), eq(records.kind, "Drawings")))
      .limit(1)
    if (!drawing) throw new AppError("Drawing not found", 404)

    const mimeType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? ""
    if (!ALLOWED_TYPES.has(mimeType)) throw new AppError("Use a PNG, JPG, WebP or GIF reference image")
    const data = await readBytes(request, MAX_IMAGE_BYTES)
    if (!data.length || !validImageSignature(mimeType, data)) throw new AppError("Image content does not match its file type")
    const fileName = safeImageName(request.headers.get("x-file-name"))
    const sha256 = createHash("sha256").update(data).digest("hex")

    const result = await db.transaction(async (tx) => {
      const [image] = await tx.insert(drawingImages).values({
        workspace_id: WORKSPACE_ID,
        record_id: recordId,
        file_name: fileName,
        mime_type: mimeType,
        sha256,
        bytes: data.length,
        data,
      }).onConflictDoNothing().returning({ id: drawingImages.id })

      if (!image) {
        const [existing] = await tx.select({ id: drawingImages.id }).from(drawingImages).where(and(
          eq(drawingImages.workspace_id, WORKSPACE_ID),
          eq(drawingImages.record_id, recordId),
          eq(drawingImages.sha256, sha256),
        )).limit(1)
        return { id: existing?.id, duplicate: true }
      }

      await tx.insert(audit).values({
        workspace_id: WORKSPACE_ID,
        record_id: recordId,
        actor_user_id: user.id,
        actor_email: user.email,
        action: "image-upload",
      })
      return { id: image.id, duplicate: false }
    })

    return NextResponse.json(result, { status: result.duplicate ? 200 : 201, headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return errorResponse(error)
  }
}
