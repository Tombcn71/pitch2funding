import { SignUp } from "@clerk/nextjs"
import { safeNext } from "@/lib/role-types"

export const metadata = { title: "Create account" }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next)
  return (
    <div className="flex justify-center px-4 py-16">
      <SignUp forceRedirectUrl={next} signInForceRedirectUrl={next} />
    </div>
  )
}
