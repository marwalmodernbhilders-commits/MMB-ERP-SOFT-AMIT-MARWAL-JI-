import { redirect } from "next/navigation"

export default function AccessDeniedPage(): never {
  redirect("/")
}
