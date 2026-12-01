import Link from "next/link"
import { SignOutButton } from "@/components/sign-out-button"

export default function AccessDeniedPage() {
  return (
    <main className="auth-page">
      <section className="auth-card access-denied" aria-labelledby="access-title">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">MMB</span>
          <div className="brand-name">
            <strong>MARWAL MODERN BUILDERS</strong>
            <span>Project operations workspace</span>
          </div>
        </div>
        <h1 id="access-title">Access not enabled</h1>
        <p className="auth-intro">Your sign-in is valid, but this email isn’t currently approved for the company workspace. Ask the administrator to add it, then try again.</p>
        <SignOutButton />
        <p className="auth-switch"><Link href="/sign-in">Return to sign in</Link></p>
      </section>
    </main>
  )
}
