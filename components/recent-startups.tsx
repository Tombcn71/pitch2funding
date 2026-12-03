"use client"

import Link from "next/link"
import { usePitches } from "@/lib/store"
import { useProfile } from "@/lib/profile"
import { publicStartups } from "@/lib/startups"
import { brand } from "@/lib/brand"
import { CompanyLogo } from "./company-logo"
import { ApplauseButton } from "./applause-button"
import { timeAgo } from "@/lib/time"
import { demoTeams } from "@/lib/teams"
import { Avatar } from "./avatar"

/** "Recently joined" — startups die zelf voor een openbaar profiel kozen. */
export function RecentStartups() {
  const pitches = usePitches()
  const profile = useProfile()
  if (!pitches || !profile) return <div className="h-80" />
  const list = publicStartups(pitches, profile)
  if (list.length === 0) return null

  return (
    <div className="mx-auto mt-14 max-w-3xl text-left">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">Recently joined {brand.name}</h2>
        <p className="text-xs text-muted">Startups that chose to be public</p>
      </div>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
        {list.map((s) => (
          <li key={s.id}>
            <Link href={`/startups/${s.id}`} className="flex items-center gap-4 p-4 hover:bg-subtle sm:p-5">
              <CompanyLogo pitch={s.pitch} size={48} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.company}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="rounded-full border border-line px-2 py-0.5 font-medium text-fg">{s.sector}</span>
                  <span>{s.city ? `${s.city}, ${s.country}` : s.country}</span>
                  <span>· joined {timeAgo(s.joinedAt)}</span>
                </p>
              </div>
              <div className="hidden -space-x-2 sm:flex">
                {(s.mine ? profile.team : (s.pitch.team ?? demoTeams[s.id] ?? [])).map((m) => (
                  <span key={m.name} className="rounded-full ring-2 ring-bg">
                    <Avatar src={m.photo} name={m.name} size={28} />
                  </span>
                ))}
              </div>
              <ApplauseButton id={s.id} count={s.applause} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
