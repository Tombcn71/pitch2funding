import { redirect } from "next/navigation"
import { getAccount } from "@/lib/roles"
import { homeOf } from "@/lib/role-types"
import { RolePicker } from "./role-picker"
import { clerkClient } from "@clerk/nextjs/server"
import { JoinAction } from "@/components/join-action"
import { chooseRole } from "./actions"

export const metadata = { title: "Welcome" }

export default async function OnboardingPage() {
  const account = await getAccount()
  if (!account) redirect("/sign-in")
  if (account.role) redirect(account.approved ? homeOf(account.role) : "/onboarding/pending")

  const client = await clerkClient()
  const teams = await client.users.getOrganizationMembershipList({ userId: account.user.id })
  if (teams.data.length) {
    async function accept() {
      "use server"
      await chooseRole("startup")
    }
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Join {teams.data[0].organization.name}</h1>
        <p className="mt-3 mb-8 text-muted">Work on the same pitch with your team.</p>
        <JoinAction action={accept} to="/space" />
      </div>
    )
  }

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
