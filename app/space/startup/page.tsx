"use client"

import Link from "next/link"
import { usePitches } from "@/lib/store"
import { useProfile, saveProfile } from "@/lib/profile"
import { Loading } from "@/components/ui"
import { CompanyProfile } from "@/components/company-profile"
import { TeamCard } from "@/components/team-card"

export default function StartupPage() {
  const all = usePitches()
  const profile = useProfile()
  if (!all || !profile) return <Loading />
  const mine = all.filter((p) => p.mine)
  const latest = mine[mine.length - 1]
  const hasContent = !!latest && (!!latest.videoUrl || !!latest.canvas.solution)

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Your startup</h1>
      <p className="mt-1 text-sm text-muted">Your company, your team and your public page.</p>

      <div className="mt-6">
        <CompanyProfile profile={profile} editable actions={<TeamCard />} />
      </div>

      <section className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-card p-5">
        <div className="max-w-xl">
          <p className="font-medium">Public startup page</p>
          <p className="mt-1 text-sm text-muted">
            Shows your team, video and pitch to everyone, once you add them. Numbers and feedback stay private.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {profile.public && hasContent ? (
            <Link href={`/startups/${latest.id}`} className="text-sm underline underline-offset-4">
              View page
            </Link>
          ) : (
            <span className="text-sm text-muted">{profile.public ? "Add a pitch to show it" : "Hidden"}</span>
          )}
          <button
            role="switch"
            aria-checked={profile.public}
            aria-label="Public startup page"
            onClick={() => saveProfile({ ...profile, public: !profile.public })}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
              profile.public ? "border-primary bg-primary" : "border-line bg-subtle"
            }`}
          >
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all ${
                profile.public ? "left-[22px] bg-white" : "left-[3px] bg-fg"
              }`}
            />
          </button>
        </div>
      </section>
    </div>
  )
}
