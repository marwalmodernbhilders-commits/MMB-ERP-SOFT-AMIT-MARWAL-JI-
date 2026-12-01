"use client"

import { useState, type FormEvent } from "react"
import useSWR from "swr"

type TeamMember = {
  email: string
  created: string
}

async function fetchMembers(url: string): Promise<TeamMember[]> {
  const response = await fetch(url, { cache: "no-store" })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || "Team access could not be loaded")
  return data
}

export function TeamAccessManager() {
  const { data: members, error, isLoading, mutate } = useSWR<TeamMember[]>("/api/team-access", fetchMembers)
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [pending, setPending] = useState(false)

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage("")
    try {
      const response = await fetch("/api/team-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || "Could not add this email")
      setEmail("")
      setMessage("Access added. Share the sign-up page with this team member.")
      await mutate()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this email")
    } finally {
      setPending(false)
    }
  }

  async function removeMember(memberEmail: string) {
    if (!window.confirm(`Remove workspace access for ${memberEmail}?`)) return
    setPending(true)
    setMessage("")
    try {
      const response = await fetch(`/api/team-access?email=${encodeURIComponent(memberEmail)}`, { method: "DELETE" })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || "Could not remove this email")
      setMessage("Workspace access removed.")
      await mutate()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not remove this email")
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="team-panel" aria-labelledby="team-access-title">
      <div>
        <h2 id="team-access-title">Team access</h2>
        <p>Add approved work emails. Members create their own password at the sign-up page; no invitation email is sent.</p>
      </div>
      <form className="team-form" onSubmit={addMember}>
        <div className="field">
          <label htmlFor="team-email">Member work email</label>
          <input
            id="team-email"
            type="email"
            autoComplete="off"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button className="button-primary" type="submit" disabled={pending}>Add email</button>
      </form>
      <div className="team-list-wrap" aria-live="polite">
        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error">{error.message}</p>}
        {isLoading ? <p>Loading approved emails…</p> : members?.length ? (
          <ul className="team-list">
            {members.map((member) => (
              <li key={member.email}>
                <span>{member.email}</span>
                <button
                  className="button-danger"
                  type="button"
                  disabled={pending}
                  aria-label={`Remove access for ${member.email}`}
                  onClick={() => removeMember(member.email)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : !error ? <p>No team emails have been added yet.</p> : null}
      </div>
    </section>
  )
}
