"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { authClient } from "@/lib/auth-client"

type AuthFormProps = {
  mode: "sign-in" | "sign-up"
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const isSignUp = mode === "sign-up"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError("")

    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim().toLowerCase()
    const password = String(form.get("password") ?? "")

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: String(form.get("name") ?? "").trim(),
            email,
            password,
          })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        setError(isSignUp
          ? "Account creation is limited to the configured administrator and invited team emails."
          : "We couldn’t sign you in with those details.")
        return
      }

      router.push("/")
      router.refresh()
    } catch {
      setError(isSignUp
        ? "Account creation is limited to the configured administrator and invited team emails."
        : "We couldn’t sign you in with those details.")
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">MMB</span>
          <div className="brand-name">
            <strong>MARWAL MODERN BUILDERS</strong>
            <span>Project operations workspace</span>
          </div>
        </div>
        <h1 id="auth-title">{isSignUp ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {isSignUp
            ? "Use the administrator address for initial setup, or the email your administrator invited."
            : "Sign in to continue to your company’s project and finance workspace."}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isSignUp && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" autoComplete="name" required maxLength={120} />
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Work email</label>
            <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={8}
              maxLength={128}
              required
            />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button-primary" type="submit" disabled={pending}>
            {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in securely"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? "Already registered? " : "New team member? "}
          <Link href={isSignUp ? "/sign-in" : "/sign-up"}>
            {isSignUp ? "Sign in" : "Create an account"}
          </Link>
        </p>
        {isSignUp && <p className="auth-footnote">No email is sent automatically. Ask your administrator to add your work email before signing up.</p>}
      </section>
    </main>
  )
}
