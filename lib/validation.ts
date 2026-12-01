import { AppError } from "./errors"

export const RECORD_KINDS = [
  "Clients", "Projects", "Sites", "Payments", "Expenses", "Tasks",
  "Site Visits", "Materials", "Employees", "Labour", "Contractors",
  "Suppliers", "Purchases", "Daily Progress", "Drawings",
  "Quotations", "Invoices",
] as const

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export function isValidEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function safeImageName(value?: string | null) {
  let name = "drawing-reference"
  if (value) {
    try {
      name = decodeURIComponent(value)
    } catch {
      throw new AppError("Invalid image filename")
    }
  }
  name = name.replace(/[\\/\0-\x1f\x7f]/g, "_").trim().slice(0, 180)
  return name || "drawing-reference"
}

export function validImageSignature(mimeType: string, data: Buffer) {
  if (mimeType === "image/png") {
    return data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  }
  if (mimeType === "image/jpeg") {
    return data.length >= 3 && data[0] === 255 && data[1] === 216 && data[2] === 255
  }
  if (mimeType === "image/gif") {
    return data.length >= 6 && ["GIF87a", "GIF89a"].includes(data.subarray(0, 6).toString("ascii"))
  }
  if (mimeType === "image/webp") {
    return data.length >= 12 && data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP"
  }
  return false
}

export function readRecordId(value: string) {
  const id = Number(value)
  if (!Number.isSafeInteger(id) || id <= 0) throw new AppError("Invalid record id")
  return id
}

export function readRecordDate(value: unknown, label = "date") {
  if (!isIsoDate(value)) throw new AppError(`A valid ${label} is required`)
  return value
}
