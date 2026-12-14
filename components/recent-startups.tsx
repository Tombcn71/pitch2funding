"use client"

import Link from "next/link"
import { usePitches } from "@/lib/store"
import { useProfile } from "@/lib/profile"
import { publicStartups } from "@/lib/startups"
import { brand } from "@/lib/brand"
import { CompanyLogo, hasLogo } from "./company-logo"

/** "Recently joined" — startups die zelf voor een openbaar profiel kozen. */
export function RecentStartups() {
  const pitches = usePitches()
  const profile = useProfile()
  if (!pitches || !profile) return <div className="h-80" />
  const list = publicStartups(pitches, profile).filter((s) => hasLogo(s.pitch, profile.logo)) // zonder logo niet tonen
  if (list.length === 0) return null

  return (
    <div className="mx-auto mt-14 max-w-3xl text-left">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">Recently joined {brand.name}</h2>
        <p className="text-xs text-muted">Tap a logo to see the pitch</p>
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {list.slice(0, 12).map((s) => (
          <li key={s.id}>
            <Link href={`/startups/${s.id}`} className="flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-card p-4 text-center hover:border-primary">
              <CompanyLogo pitch={s.pitch} size={56} />
              <span className="w-full truncate text-xs font-medium">{s.company}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
