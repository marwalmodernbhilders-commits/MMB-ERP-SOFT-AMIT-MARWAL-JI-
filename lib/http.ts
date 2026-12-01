import { AppError } from "./errors"

export async function readJson(request: Request, maxBytes = 65_536) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0)
  if (declaredLength > maxBytes) throw new AppError("Request too large", 413)

  const text = await request.text()
  if (new TextEncoder().encode(text).byteLength > maxBytes) throw new AppError("Request too large", 413)
  try {
    return JSON.parse(text || "{}") as unknown
  } catch {
    throw new AppError("Invalid JSON request")
  }
}

export async function readBytes(request: Request, maxBytes: number) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0)
  if (declaredLength > maxBytes) throw new AppError("Image exceeds the 1 MB limit", 413)
  const data = Buffer.from(await request.arrayBuffer())
  if (data.length > maxBytes) throw new AppError("Image exceeds the 1 MB limit", 413)
  return data
}

export function isSameOriginRequest(request: Request) {
  const originHeader = request.headers.get("origin")
  if (!originHeader) return false

  let origin: string
  try {
    origin = new URL(originHeader).origin
  } catch {
    return false
  }

  const allowedOrigins = new Set([new URL(request.url).origin])
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const host = forwardedHost || request.headers.get("host")
  if (host) {
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || new URL(request.url).protocol.slice(0, -1)
    try {
      allowedOrigins.add(new URL(`${protocol}://${host}`).origin)
    } catch {
      return false
    }
  }

  return allowedOrigins.has(origin)
}
