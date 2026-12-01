import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { AuthForm } from "@/components/auth-form"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"

export const dynamic = "force-dynamic"

export default async function SignInPage() {
  const user = await getAuthenticatedUser(await headers())
  if (user) redirect(await getTeamRole(user) ? "/" : "/access-denied")
  return <AuthForm mode="sign-in" />
}
