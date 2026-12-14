import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { schoolBySlug, joinSchool } from "@/lib/orgs"
import { getAccount } from "@/lib/roles"
import { chooseRole } from "@/app/onboarding/actions"
import { JoinAction } from "@/components/join-action"

/** pitch2funding.com/<school>: studenten komen hier binnen. */
export default async function SchoolPage({ params }: { params: Promise<{ school: string }> }) {
  const { school: slug } = await params
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) notFound()
  const [school, account] = await Promise.all([schoolBySlug(slug), getAccount()])
  if (!school) notFound()
  if (account?.schoolId === school.id) redirect("/accelerators/members")
  const next = encodeURIComponent(`/${slug}`)

  async function accept() {
    "use server"
    await chooseRole("startup")
    await joinSchool(slug)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Join {school.name}</h1>
      <p className="mt-3 text-muted">
        Build your pitch, practise it and record your video. {school.name} can see your name, e-mail, progress and the pitches you send in.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        {school.full ? (
          <>
            <p className="text-sm text-muted">This programme is full. You can still practise for free.</p>
            <Link href="/pitch" className="btn-primary rounded-full px-6 py-3">
              Build your pitch — free
            </Link>
          </>
        ) : !account ? (
          <>
            <Link href={`/sign-up?next=${next}`} className="btn-primary rounded-full px-6 py-3">
              Create free account
            </Link>
            <Link href={`/sign-in?next=${next}`} className="text-sm underline underline-offset-4">
              Already have an account? Sign in
            </Link>
          </>
        ) : account.role && account.role !== "startup" ? (
          <p className="text-sm text-muted">
            You&apos;re signed in as {account.user.primaryEmailAddress?.emailAddress}. Students join here with their own account.
          </p>
        ) : (
          <JoinAction action={accept} to="/space" />
        )}
      </div>
      <p className="mt-10 rounded-xl border border-line bg-subtle p-4 text-sm text-muted">
        <span className="font-medium text-fg">Are you from {school.name}?</span> Sign in with the e-mail address we registered for
        your school. This same page then shows your students.
      </p>
    </div>
  )
}
