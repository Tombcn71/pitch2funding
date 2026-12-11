"use client"

import Link from "next/link"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { useOrg } from "@/lib/programme"
import { Loading, PageHeader, StatusBadge } from "@/components/ui"
import type { PitchStatus } from "@/lib/types"

export default function MembersPage() {
  const org = useOrg()
  const [copied, setCopied] = useState(false)
  if (!org) return <Loading />
  const link = org.slug ? `${window.location.origin}/${org.slug}` : null

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <PageHeader eyebrow={org.name} title="Your students" />

      {link ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line p-5">
          <div className="min-w-0">
            <p className="text-sm font-medium">Your link — send it to your students. They create an account and appear in the list below.</p>
            <p className="mt-1 truncate text-sm text-muted">{link}</p>
            <p className="mt-1 text-sm text-muted">
              {org.used} of {org.maxSeats} places used
            </p>
          </div>
          <button
            onClick={() => {
              void navigator.clipboard.writeText(link)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            }}
            className="btn-primary"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      ) : (
        <p className="mt-3 max-w-2xl text-muted">Want your own link for your startups? Contact us.</p>
      )}

      {org.members.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line p-10 text-center text-muted">No students yet.</div>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-xl border border-line">
          {org.members.map((m) => (
            <li key={m.userId} className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{m.name}</p>
                <p className="truncate text-sm text-muted">{[m.company, m.email, m.hasVideo ? "Video added" : ""].filter(Boolean).join(" · ")}</p>
              </div>
              {m.status ? <StatusBadge status={m.status as PitchStatus} /> : <span className="text-sm text-muted">No pitch yet</span>}
              {m.pitchId && (
                <Link href={`/accelerators/${m.pitchId}`} className="btn-secondary px-3 py-1.5">
                  View
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
