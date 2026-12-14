import { redirect } from "next/navigation"
import { getAccount } from "@/lib/roles"
import { Schools } from "./schools"

export const metadata = { title: "Admin" }

export default async function AdminPage() {
  const account = await getAccount()
  if (!account) redirect("/sign-in?next=%2Fadmin")
  if (!account.isAdmin)
    return (
      <p className="mx-auto max-w-xl px-4 py-20 text-center text-muted">
        You&apos;re signed in as {account.user.primaryEmailAddress?.emailAddress}. This account has no admin access — sign out
        (top right) and sign in with the admin e-mail.
      </p>
    )
  return <Schools />
}
