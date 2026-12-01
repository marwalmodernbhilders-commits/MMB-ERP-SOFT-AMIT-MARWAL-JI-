import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { SignOutButton } from "@/components/sign-out-button"
import { TeamAccessManager } from "@/components/team-access-manager"
import { getAuthenticatedUser, getTeamRole } from "@/lib/authz"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const user = await getAuthenticatedUser(await headers())
  if (!user) redirect("/sign-in")

  const role = await getTeamRole(user)
  if (!role) redirect("/access-denied")

  return (
    <main className="workspace-page">
      <header className="workspace-toolbar">
        <div className="toolbar-user">
          <span className="brand-mark" aria-hidden="true">MMB</span>
          <div className="toolbar-identity">
            <strong>Marwal Modern Builders</strong>
            <span>{user.email}</span>
          </div>
        </div>
        <SignOutButton />
      </header>
      {role === "admin" && <TeamAccessManager />}
      <section className="workspace-frame" aria-label="ERP workspace">
        <iframe src="/index.html" title="MMB project operations workspace" />
      </section>
    </main>
  )
}
