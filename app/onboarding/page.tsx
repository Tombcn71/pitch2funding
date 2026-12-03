import { redirect } from "next/navigation"
import { getAccount } from "@/lib/roles"
import { homeOf } from "@/lib/role-types"
import { RolePicker } from "./role-picker"

export const metadata = { title: "Welcome" }

export default async function OnboardingPage() {
  const account = await getAccount()
  if (!account) redirect("/sign-in")
  if (account.role) redirect(account.approved ? homeOf(account.role) : "/onboarding/pending")

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="text-xs font-medium uppercase tracking-widest text-muted">
        Welcome{account.user.firstName ? `, ${account.user.firstName}` : ""}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">How will you use the platform?</h1>
      <p className="mt-2 text-muted">You choose this once. It decides what you see after you sign in.</p>
      <RolePicker />
    </div>
  )
}
