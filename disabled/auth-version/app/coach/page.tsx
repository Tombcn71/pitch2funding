"use client"

import Link from "next/link"
import { useState } from "react"
import { usePitches, type PitchStatus } from "@/lib/store"
import { Loading, PageHeader, StatusBadge, formatDate } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { useUser } from "@clerk/nextjs"
import { CompanyLogo } from "@/components/company-logo"
import { TrainingRequests } from "./training-requests"

const filters: { key: "review" | "all" | PitchStatus; label: string }[] = [
  { key: "all", label: "All startups" },
  { key: "review", label: "To review" },
  { key: "investment_ready", label: "Ready to apply" },
]

export default function CoachPage() {
  const all = usePitches()
  const { user } = useUser()
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all")
  if (!all || !user) return <Loading />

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
        <Avatar src={user.imageUrl} name={user.fullName ?? "Coach"} size={56} />
        <div className="min-w-0">
          <p className="font-semibold">Welcome back, {user.firstName}</p>
          <p className="text-sm text-muted">
            {counts.review === 0
              ? "No pitches waiting for review."
              : `${counts.review} pitch${counts.review === 1 ? "" : "es"} waiting for your review.`}
          </p>
        </div>
      </div>

      <TrainingRequests />

      <PageHeader eyebrow="Coach dashboard" title="Your startups" />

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
