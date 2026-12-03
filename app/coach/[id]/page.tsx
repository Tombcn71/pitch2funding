"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, Check, Send, Undo2 } from "lucide-react"
import { store, usePitch, type Pitch } from "@/lib/store"
import { canvasFields } from "@/lib/pitch-canvas"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { FeedbackNote } from "@/components/feedback-note"
import { Loading, NotFound, StatusBadge, formatDate } from "@/components/ui"
import { CompanyLogo } from "@/components/company-logo"
import { TeamList } from "@/components/team-list"
import { demoTeams } from "@/lib/teams"
import { useProfile } from "@/lib/profile"
import { carlos, matchingInvestors } from "@/lib/investors"

export default function CoachReviewPage() {
  const { id } = useParams<{ id: string }>()
  const pitch = usePitch(id)
  const profile = useProfile()
  if (pitch === undefined) return <Loading />
  if (pitch === null) return <NotFound back="/coach" label="Back to dashboard" />

  const script = pitch.versions[0]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/coach" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CompanyLogo pitch={pitch} size={44} />
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{pitch.company}</h1>
        <StatusBadge status={pitch.status} />
      </div>
      <p className="mt-1 text-muted">
        {pitch.founder} · {pitch.country} · {pitch.sector}
        {pitch.pitchDate && ` · pitches ${formatDate(pitch.pitchDate)}`}
      </p>
      <div className="mt-3">
        <TeamList team={pitch.mine ? (profile?.team ?? []) : (demoTeams[pitch.id] ?? [])} compact />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_280px]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-muted">Pitch canvas</h2>
            <div className="space-y-6">
              {canvasFields.map((f) => (
                <Block key={f.key} pitch={pitch} section={f.key} title={f.label}>
                  <p className="whitespace-pre-line">{pitch.canvas[f.key] || <span className="text-muted">—</span>}</p>
                </Block>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-muted">
              Script {script && `· v${pitch.versions.length}, ${formatDate(script.createdAt)}`}
            </h2>
            <Block pitch={pitch} section="script" title="Script">
              {script ? <PitchMarkdown text={script.script} /> : <p className="text-muted">No script yet.</p>}
            </Block>
          </section>

          <section>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-widest text-muted">Overall</h2>
            <Block pitch={pitch} section="general" title="General feedback" />
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line p-5">
            <p className="font-medium">Review</p>
            <p className="mt-1 text-sm text-muted">{pitch.feedback.length} feedback notes</p>
            <div className="mt-4 space-y-2">
              <button onClick={() => store.setStatus(pitch.id, "feedback")} className="btn-primary w-full">
                <Send className="h-4 w-4" /> Send feedback
              </button>
              <button onClick={() => store.setStatus(pitch.id, "investment_ready")} className="btn-secondary w-full">
                <Check className="h-4 w-4" /> Mark investment ready
              </button>
              {pitch.status !== "draft" && (
                <button onClick={() => store.setStatus(pitch.id, "draft")} className="btn-secondary w-full">
                  <Undo2 className="h-4 w-4" /> Back to draft
                </button>
              )}
            </div>
          </div>
          {pitch.status === "investment_ready" && <SharedWith pitch={pitch} />}
          {pitch.introRequests.length > 0 && (
            <div className="rounded-xl border border-line p-5">
              <p className="font-medium">Investor interest</p>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {pitch.introRequests.map((n) => (
                  <li key={n}>{n} requested an intro</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

function SharedWith({ pitch }: { pitch: Pitch }) {
  const me = carlos.use()
  if (!me) return null
  const names = matchingInvestors(pitch, me.prefs)
  const viewed = new Set((pitch.events ?? []).filter((e) => e.type === "view").map((e) => e.investor))
  return (
    <div className="rounded-xl border border-line p-5">
      <p className="font-medium">Shared with {names.length} matching investor{names.length === 1 ? "" : "s"}</p>
      <p className="mt-1 text-xs text-muted">They got a notification based on their sector, region and stage.</p>
      {names.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm">
          {names.map((n) => (
            <li key={n} className="flex items-center justify-between gap-2">
              <span>{n}</span>
              <span className="text-xs text-muted">{viewed.has(n) ? "Watched" : "Notified"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Block({
  pitch,
  section,
  title,
  children,
}: {
  pitch: Pitch
  section: string
  title: string
  children?: React.ReactNode
}) {
  const [text, setText] = useState("")
  const notes = pitch.feedback.filter((f) => f.section === section)

  const add = () => {
    if (!text.trim()) return
    store.addFeedback(pitch.id, section, text.trim())
    setText("")
  }

  return (
    <div className="rounded-xl border border-line p-5">
      {children && (
        <>
          <p className="mb-2 text-sm font-medium">{title}</p>
          <div className="text-[15px] leading-relaxed">{children}</div>
        </>
      )}
      {notes.map((n) => (
        <FeedbackNote key={n.id} note={n} className="mt-3" onDelete={() => store.deleteFeedback(pitch.id, n.id)} />
      ))}
      <div className="mt-3 flex gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && add()}
          rows={1}
          placeholder={`Feedback on ${title.toLowerCase()}…`}
          className="field min-h-10 resize-y py-2 text-sm"
        />
        <button onClick={add} disabled={!text.trim()} className="btn-secondary px-3" aria-label="Add feedback">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
