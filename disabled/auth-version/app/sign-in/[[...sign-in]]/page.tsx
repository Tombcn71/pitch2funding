import { SignIn } from "@clerk/nextjs"
import { safeNext } from "@/lib/role-types"

export const metadata = { title: "Sign in" }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next)
  return (
    <div className="flex justify-center px-4 py-16">
      <SignIn forceRedirectUrl={next} signUpForceRedirectUrl={next} />
    </div>
  )
}
