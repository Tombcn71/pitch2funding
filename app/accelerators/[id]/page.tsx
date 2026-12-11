"use client"

import Link from "next/link"
import { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowLeft, BadgeCheck, Check } from "lucide-react"
import { VideoEmbed } from "@/components/video-embed"
import { store, usePitch } from "@/lib/store"
import { canvasFields } from "@/lib/pitch-canvas"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { Loading, NotFound, StatusBadge, formatDate } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { CompanyLogo } from "@/components/company-logo"
import { TeamList } from "@/components/team-list"
import { demoTeams } from "@/lib/teams"
import { coach } from "@/lib/coach"
import { programmeOf, useOrg } from "@/lib/programme"
import { inviteOptions, invitesFrom, isListed, isReady, stageOf } from "@/lib/accelerator"

export default function AcceleratorStartupPage() {
  const { id } = useParams<{ id: string }>()
  const pitch = usePitch(id)
  const org = useOrg()
  if (pitch === undefined || !org) return <Loading />
  const demoProgramme = programmeOf(org)
  if (pitch === null || !isListed(pitch)) return <NotFound back="/accelerators" label="Back to startups" />

  const facts = canvasFields.filter((f) => ["market", "traction", "business", "team"].includes(f.key))

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/accelerators" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Startups
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompanyLogo pitch={pitch} size={56} />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">{pitch.company}</h1>
            <p className="mt-1 text-muted">
              {pitch.founder} · {pitch.sector} · {pitch.country} · {stageOf(pitch)}
            </p>
          </div>
        </div>
        {isReady(pitch) ? (
          <p className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm">
            <BadgeCheck className="h-4 w-4" /> Ready to apply · coached by {coach.name}
          </p>
        ) : (
          <StatusBadge status={pitch.status} />
        )}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <VideoEmbed url={pitch.videoUrl} emptyText="This startup hasn't added a video pitch yet" />

          {(pitch.team ?? demoTeams[pitch.id])?.length ? (
            <div className="mt-10">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-widest text-muted">Team</h2>
              <div className="rounded-xl border border-line bg-card p-5">
                <TeamList team={pitch.team ?? demoTeams[pitch.id]} />
              </div>
            </div>
          ) : null}

          <h2 className="mt-10 text-xs font-medium uppercase tracking-widest text-muted">Pitch script</h2>
          <article className="mt-3 rounded-xl border border-line p-6 sm:p-8">
            {pitch.versions[0] ? <PitchMarkdown text={pitch.versions[0].script} /> : <p className="text-muted">—</p>}
          </article>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <InvitePanel programme={demoProgramme} pitchId={pitch.id} company={pitch.company} invites={invitesFrom(pitch, demoProgramme.name)} />

          <dl className="space-y-4 rounded-xl border border-line p-5 text-sm">
            <div>
              <dt className="text-muted">The ask</dt>
              <dd className="mt-0.5 leading-relaxed">{pitch.canvas.ask}</dd>
            </div>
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

function InvitePanel({
  programme: demoProgramme,
  pitchId,
  company,
  invites,
}: {
  programme: ReturnType<typeof programmeOf>
  pitchId: string
  company: string
  invites: ReturnType<typeof invitesFrom>
}) {
  const options = inviteOptions(demoProgramme).filter((o) => !invites.some((i) => i.title === o.title))
  const [choice, setChoice] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const { contact } = demoProgramme
  const selected = options.find((o) => o.key === choice) ?? options[0]

  const send = () => {
    if (!selected) return
    store.invite(pitchId, {
      programme: demoProgramme.name,
      from: contact.name,
      title: selected.title,
      date: selected.date,
      city: selected.city,
      message: message.trim() || undefined,
    })
    setChoice(null)
    setMessage("")
  }

  return (
    <div className="rounded-xl border border-line p-5">
      <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
        <Avatar src={contact.photo} name={contact.name} size={36} />
        <p className="text-sm">
          Viewing as <span className="font-medium">{contact.name}</span>
          <span className="block text-xs text-muted">{demoProgramme.name}</span>
        </p>
      </div>

      {invites.length > 0 && (
        <ul className="mb-5 space-y-3">
          {invites.map((i) => (
            <li key={i.id} className="flex items-start gap-2 text-sm">
              <Check className={`mt-0.5 h-4 w-4 shrink-0 ${i.response === "declined" ? "text-muted" : "text-success"}`} />
              <span>
                <span className="font-medium">{i.title}</span>
                <span className="block text-xs text-muted">
                  {i.response === "accepted"
                    ? `${company} accepted`
                    : i.response === "declined"
                      ? `${company} declined`
                      : `Invited ${formatDate(i.at)} — waiting for a reply`}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {options.length === 0 ? (
        <p className="text-sm text-muted">You&apos;ve invited {company} to everything you have planned.</p>
      ) : (
        <>
          <p className="text-sm font-medium">Invite {company} to</p>
          <div className="mt-3 space-y-2">
            {options.map((o) => (
              <button
                key={o.key}
                type="button"
                onClick={() => setChoice(o.key)}
                aria-pressed={selected?.key === o.key}
                className={`w-full cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                  selected?.key === o.key ? "border-fg" : "border-line hover:border-fg/40"
                }`}
              >
                <p className="text-sm font-medium">{o.title}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {o.date ? `${formatDate(o.date)} · ${o.city}` : o.text}
                </p>
              </button>
            ))}
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Personal message (optional)"
            rows={3}
            className="mt-3 w-full resize-none rounded-lg border border-line bg-card p-3 text-sm outline-none focus:border-primary"
          />
          <button onClick={send} className="btn-primary mt-3 w-full">
            Send invitation
          </button>
          <p className="mt-3 text-xs text-muted">The startup gets a notification and can accept or decline.</p>
        </>
      )}
    </div>
  )
}
