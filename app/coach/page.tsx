"use client"

import Link from "next/link"
import { useState } from "react"
import { useAllPitches, type PitchStatus } from "@/lib/store"
import { Loading, PageHeader, StatusBadge, formatDate } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { coach } from "@/lib/coach"
import { CompanyLogo, hasLogo } from "@/components/company-logo"
import { TrainingRequests } from "./training-requests"

const filters: { key: "review" | "all" | PitchStatus; label: string }[] = [
  { key: "all", label: "All startups" },
  { key: "review", label: "To review" },
  { key: "investment_ready", label: "Ready to apply" },
]

export default function CoachPage() {
  const everything = useAllPitches()
  const [showNoLogo, setShowNoLogo] = useState(false)
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all")
  if (!everything) return <Loading />
  // Startups zonder logo staan niet in de lijst (tenzij je ze zelf laat zien)
  const all = showNoLogo ? everything : everything.filter((p) => hasLogo(p))
  const hidden = everything.length - everything.filter((p) => hasLogo(p)).length

  const counts = {
    review: all.filter((p) => p.status === "in_review").length,
    ready: all.filter((p) => p.status === "investment_ready").length,
    startups: new Set(all.map((p) => p.company)).size,
  }
  const list = all.filter((p) =>
    filter === "all" ? true : filter === "review" ? p.status === "in_review" : p.status === filter,
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 flex items-center gap-4 rounded-xl border border-line p-5">
        <Avatar src={coach.photo} name={coach.name} size={56} />
        <div className="min-w-0">
          <p className="font-semibold">Welcome back, {coach.firstName}</p>
          <p className="text-sm text-muted">
            {counts.review === 0
              ? "No pitches waiting for review."
              : `${counts.review} pitch${counts.review === 1 ? "" : "es"} waiting for your review.`}
          </p>
        </div>
      </div>

      <Link href="/coach/metrics" className="mb-6 inline-block text-sm text-primary underline underline-offset-4">Beta metrics</Link>
      <TrainingRequests />

      <PageHeader eyebrow="Coach dashboard" title="Your startups" />
      {hidden > 0 && (
        <button onClick={() => setShowNoLogo(!showNoLogo)} className="mt-3 cursor-pointer text-sm text-muted underline underline-offset-4 hover:text-fg">
          {showNoLogo ? "Hide startups without a logo" : `Show ${hidden} startup${hidden === 1 ? "" : "s"} without a logo`}
        </button>
      )}

      <div className="mt-8 grid grid-cols-3 gap-3">
        {[
          { label: "To review", value: counts.review },
          { label: "Ready to apply", value: counts.ready },
          { label: "Startups", value: counts.startups },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line p-4 sm:p-5">
            <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{s.value}</p>
            <p className="mt-1 text-xs text-muted sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
              filter === f.key ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-line p-10 text-center text-muted">Nothing here right now.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/coach/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-subtle sm:p-5">
                <CompanyLogo pitch={p} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {p.company} <span className="font-normal text-muted">· {p.founder}</span>
                  </p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    <span>{p.country}</span>
                    <span>{p.sector}</span>
                    {p.pitchDate && <span>Pitches {formatDate(p.pitchDate)}</span>}
                    <span>Updated {formatDate(p.updatedAt)}</span>
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
