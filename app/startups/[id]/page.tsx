"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, Check, Link2, Lock, MapPin } from "lucide-react"
import { usePitches } from "@/lib/store"
import { useProfile } from "@/lib/profile"
import { publicStartups } from "@/lib/startups"
import { brand } from "@/lib/brand"
import { timeAgo } from "@/lib/time"
import { CompanyLogo } from "@/components/company-logo"
import { ApplauseButton } from "@/components/applause-button"
import { TeamList } from "@/components/team-list"
import { demoTeams } from "@/lib/teams"
import { Loading } from "@/components/ui"
import { VideoEmbed } from "@/components/video-embed"
import { canvasFields } from "@/lib/pitch-canvas"

export default function PublicStartupPage() {
  const { id } = useParams<{ id: string }>()
  const pitches = usePitches()
  const profile = useProfile()
  const [copied, setCopied] = useState(false)
  if (!pitches || !profile) return <Loading />

  const s = publicStartups(pitches, profile).find((x) => x.id === id)
  if (!s) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <Lock className="mx-auto h-6 w-6 text-muted" />
        <p className="mt-4 text-muted">This startup&apos;s profile is private.</p>
        <Link href="/" className="btn-secondary mt-6">
          Back to home
        </Link>
      </div>
    )
  }

  const url = typeof window !== "undefined" ? window.location.href : ""
  const text = `${s.company} is building something great in ${s.sector} — check them out on ${brand.name}`
  const share = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "X", href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
  ]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Home
      </Link>

      <div className="mt-6 flex items-start gap-5">
        <CompanyLogo pitch={s.pitch} size={80} />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tight">{s.company}</h1>
          <p className="mt-1 text-lg text-muted">{s.tagline}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="rounded-full border border-line px-2.5 py-0.5 font-medium text-fg">{s.sector}</span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {s.country}
            </span>
            <span>· {s.stage}</span>
            {s.school && <span>· From {s.school}</span>}
            <span>· joined {timeAgo(s.joinedAt)}</span>
          </p>
        </div>
        <ApplauseButton id={s.id} count={s.applause} large />
      </div>

      {s.pitch.videoUrl && (
        <div className="mt-10">
          <VideoEmbed url={s.pitch.videoUrl} />
        </div>
      )}

      <section className="mt-10 space-y-6">
        {canvasFields
          .filter((f) => ["oneliner", "problem", "solution", "uniqueness"].includes(f.key) && s.pitch.canvas[f.key])
          .map((f) => (
            <div key={f.key}>
              <h2 className="text-xs font-medium uppercase tracking-widest text-muted">{f.label}</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{s.pitch.canvas[f.key]}</p>
            </div>
          ))}
      </section>

      {/* Team */}
      <section className="mt-10">
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted">Team</h2>
        <div className="mt-3">
          <TeamList team={s.mine ? profile.team : (s.pitch.team ?? demoTeams[s.id] ?? [{ name: s.founder, role: "Founder", photo: "" }])} />
        </div>
      </section>

      {/* Delen */}
      <section className="mt-10">
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted">Like the idea? Share it</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => {
              navigator.clipboard.writeText(url)
              setCopied(true)
              setTimeout(() => setCopied(false), 2000)
            }}
            className="btn-secondary"
          >
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />} {copied ? "Copied" : "Copy link"}
          </button>
          {share.map((x) => (
            <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              {x.label}
            </a>
          ))}
        </div>
      </section>

      {/* Afgeschermd */}
      <section className="mt-10 flex items-start gap-4 rounded-2xl border border-line bg-subtle p-6">
        <Lock className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">The full pitch is private</p>
          <p className="mt-1 text-sm text-muted">
            The pitch, numbers and the ask stay private. Only the startup and its coach on {brand.name} can see them.
          </p>
        </div>
      </section>
    </div>
  )
}
