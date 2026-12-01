import { toNextJsHandler } from "better-auth/next-js"
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { canRegisterEmail } from "@/lib/authz"

export const runtime = "nodejs"

const handlers = toNextJsHandler(auth)
export const GET = handlers.GET

export async function POST(request: Request) {
  const url = new URL(request.url)
  if (url.pathname.endsWith("/sign-up/email")) {
    let email = ""
    try {
      const body = await request.clone().json() as { email?: unknown }
      if (typeof body.email === "string") email = body.email.trim().toLowerCase()
    } catch {
      return NextResponse.json({ message: "Invalid sign-up request" }, { status: 400 })
    }

    if (!email || !(await canRegisterEmail(email))) {
      return NextResponse.json(
        { message: "Account creation is limited to the configured administrator and invited team emails." },
        { status: 403 },
      )
    }
  }

  return handlers.POST(request)
}
