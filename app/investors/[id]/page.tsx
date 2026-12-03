"use client"

import Link from "next/link"
import { useEffect } from "react"
import { useParams } from "next/navigation"
import { ArrowLeft, BadgeCheck, Check, Play } from "lucide-react"
import { store, usePitch } from "@/lib/store"
import { canvasFields } from "@/lib/pitch-canvas"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { Loading, NotFound } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { demoInvestor } from "@/lib/investor"
import { CompanyProfile } from "@/components/company-profile"
import { CompanyLogo } from "@/components/company-logo"
import { TeamList } from "@/components/team-list"
import { demoTeams } from "@/lib/teams"
import { useProfile } from "@/lib/profile"

const DEMO_INVESTOR = demoInvestor.name

export default function InvestorPitchPage() {
  const { id } = useParams<{ id: string }>()
  const pitch = usePitch(id)
  const profile = useProfile()
  const isReady = pitch?.status === "investment_ready"
  // Bekijken registreren, zodat de startup een melding krijgt
  useEffect(() => {
    if (isReady) store.recordView(id, DEMO_INVESTOR)
  }, [id, isReady])
  if (pitch === undefined || !profile) return <Loading />
  if (pitch === null || pitch.status !== "investment_ready") return <NotFound back="/investors" label="Back to demo day" />

  const requested = pitch.introRequests.includes(DEMO_INVESTOR)
  const facts = canvasFields.filter((f) => ["market", "traction", "business", "team"].includes(f.key))

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/investors" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Demo day
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompanyLogo pitch={pitch} size={56} />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{pitch.company}</h1>
            <p className="mt-1 text-muted">
              {pitch.founder} · {pitch.sector} · {pitch.country}
            </p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm">
          <BadgeCheck className="h-4 w-4" /> Coached by Martina Guzman
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_300px]">
        <div>
          {/* Placeholder voor de videopitch (volgende stap) */}
          <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-line bg-subtle text-muted">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-fg text-bg">
              <Play className="ml-0.5 h-6 w-6" />
            </span>
            <p className="text-sm">Video pitch — coming in the next step</p>
          </div>

          {!pitch.mine && demoTeams[pitch.id] && (
            <div className="mt-10">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted">Team</h2>
              <div className="rounded-xl border border-line p-5">
                <TeamList team={demoTeams[pitch.id]} />
              </div>
            </div>
          )}
          {pitch.mine && (
            <div className="mt-10">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted">Company & team</h2>
              <CompanyProfile profile={profile} />
            </div>
          )}

          <h2 className="mt-10 text-xs font-medium uppercase tracking-widest text-muted">Pitch script</h2>
          <article className="mt-3 rounded-xl border border-line p-6 sm:p-8">
            {pitch.versions[0] ? <PitchMarkdown text={pitch.versions[0].script} /> : <p className="text-muted">—</p>}
          </article>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line p-5">
            <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
              <Avatar src={demoInvestor.photo} name={demoInvestor.name} size={36} />
              <p className="text-sm">
                Viewing as <span className="font-medium">{demoInvestor.name}</span>
              </p>
            </div>
            <p className="text-sm text-muted">The ask</p>
            <p className="mt-1 font-medium leading-snug">{pitch.canvas.ask}</p>
            {requested ? (
              <p className="mt-5 flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-success" /> Intro requested — the founder will be asked to confirm.
              </p>
            ) : (
              <button onClick={() => store.requestIntro(pitch.id, DEMO_INVESTOR)} className="btn-primary mt-5 w-full">
                Request introduction
              </button>
            )}
            <p className="mt-3 text-xs text-muted">Contact details are only shared when both sides agree.</p>
          </div>

          <dl className="space-y-4 rounded-xl border border-line p-5 text-sm">
            {facts.map((f) => (
              <div key={f.key}>
                <dt className="text-muted">{f.label}</dt>
                <dd className="mt-0.5 leading-relaxed">{pitch.canvas[f.key]}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  )
}
