import { NextResponse } from "next/server"

export class AppError extends Error {
  constructor(message: string, public status = 400) {
    super(message)
    this.name = "AppError"
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }

  if (error && typeof error === "object" && "code" in error && error.code === "23505") {
    return NextResponse.json({ error: "That reference is already in use" }, { status: 400 })
  }

  console.error("[erp-api] Request failed", error instanceof Error ? error.message : "Unknown error")
  return NextResponse.json({ error: "The workspace request could not be completed" }, { status: 500 })
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Sign in to access the workspace" }, { status: 401 })
}

export function forbiddenResponse() {
  return NextResponse.json({ error: "Your account does not have workspace access" }, { status: 403 })
}
