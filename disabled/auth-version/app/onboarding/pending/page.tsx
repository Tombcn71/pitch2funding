import Link from "next/link"
import { redirect } from "next/navigation"
import { getAccount } from "@/lib/roles"
import { homeOf } from "@/lib/role-types"

export const metadata = { title: "Almost there" }

export default async function PendingPage() {
  const account = await getAccount()
  if (!account) redirect("/sign-in")
  if (!account.role) redirect("/onboarding")
  if (account.approved) redirect(homeOf(account.role))

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">We&apos;re verifying your organisation</h1>
      <p className="mt-3 text-muted">
        Startups share their pitches with us, so we check every organisation before giving access. We&apos;ll email you as
        soon as your account is ready.
      </p>
      <Link href="/contact" className="btn-secondary mt-8">
        Questions? Contact us
      </Link>
    </div>
  )
}
