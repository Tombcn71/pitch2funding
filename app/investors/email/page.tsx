"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { usePitches, type Pitch } from "@/lib/store"
import { carlos, matches, readyAtOf, stageOf, type InvestorPrefs } from "@/lib/investors"
import { demoInvestor } from "@/lib/investor"
import { coach } from "@/lib/coach"
import { CompanyLogo } from "@/components/company-logo"
import { Avatar } from "@/components/avatar"
import { Loading } from "@/components/ui"
import { brand } from "@/lib/brand"

const BRAND = brand.name

export default function EmailPreviewPage() {
  const all = usePitches()
  const me = carlos.use()
  const [type, setType] = useState<"instant" | "weekly">("instant")
  if (!all || !me) return <Loading />

  const matching = all.filter((p) => matches(p, me.prefs)).sort((a, b) => readyAtOf(b).localeCompare(readyAtOf(a)))
  const latest = matching[0]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Link href="/investors" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Deal flow
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Email preview</h1>
      <p className="mt-2 text-muted">What {demoInvestor.firstName} receives. In the prototype no emails are sent.</p>

      <div className="mt-6 flex gap-2">
        {[
          { key: "instant" as const, label: "New startup (instant)" },
          { key: "weekly" as const, label: "Weekly digest" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setType(t.key)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
              type === t.key ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Mailvenster */}
      <div className="mt-6 overflow-hidden rounded-xl border border-line">
        <div className="space-y-1 border-b border-line bg-subtle px-5 py-4 text-sm">
          <p>
            <span className="text-muted">From:</span> {BRAND} &lt;deals@{brand.domain}&gt;
          </p>
          <p>
            <span className="text-muted">To:</span> {demoInvestor.name}
          </p>
          <p className="font-semibold">
            {type === "instant"
              ? latest
                ? `New startup for you: ${latest.company} (${latest.sector} · ${latest.country})`
                : "New startup for you"
              : `Your weekly deal flow: ${matching.length} coached startup${matching.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {/* E-mail zelf: altijd licht, zoals in een mailprogramma */}
        <div className="bg-[#f5f5f5] px-3 py-8 text-[#0a0a0a] sm:px-8">
          <div className="mx-auto max-w-[560px] rounded-lg bg-white p-6 sm:p-8">
            <p className="text-sm font-semibold tracking-tight">{BRAND}</p>
            {type === "instant" ? (
              latest ? (
                <InstantEmail pitch={latest} prefs={me.prefs} />
              ) : (
                <p className="mt-6 text-sm text-[#6b6b6b]">No matching startups yet — the email will appear here.</p>
              )
            ) : (
              <WeeklyEmail pitches={matching} />
            )}
            <p className="mt-8 border-t border-[#e5e5e5] pt-4 text-xs leading-relaxed text-[#6b6b6b]">
              You receive this because you follow {describePrefs(me.prefs)}.{" "}
              <Link href="/investors/settings" className="underline">
                Change preferences
              </Link>{" "}
              · Unsubscribe
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function InstantEmail({ pitch, prefs }: { pitch: Pitch; prefs: InvestorPrefs }) {
  return (
    <>
      <p className="mt-6 text-sm">Hi {demoInvestor.firstName},</p>
      <p className="mt-3 text-sm leading-relaxed">
        A new startup matching your interests ({describePrefs(prefs)}) has just been marked investment ready by{" "}
        {coach.name}.
      </p>
      <div className="mt-6 rounded-lg border border-[#e5e5e5] p-5">
        <div className="flex items-center gap-3">
          <CompanyLogo pitch={pitch} size={44} />
          <div>
            <p className="font-semibold">{pitch.company}</p>
            <p className="text-xs text-[#6b6b6b]">
              {pitch.sector} · {pitch.country} · {stageOf(pitch)}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed">{pitch.canvas.solution}</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div>
            <dt className="text-xs text-[#6b6b6b]">Traction</dt>
            <dd>{pitch.canvas.traction}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#6b6b6b]">The ask</dt>
            <dd>{pitch.canvas.ask}</dd>
          </div>
        </dl>
        <Link
          href={`/investors/${pitch.id}`}
          className="mt-5 inline-block rounded-md bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white"
        >
          Watch the pitch
        </Link>
      </div>
      <div className="mt-6 flex items-center gap-3 text-sm">
        <Avatar src={coach.photo} name={coach.name} size={32} />
        <p className="text-[#6b6b6b]">Coached by {coach.name}</p>
      </div>
    </>
  )
}

function WeeklyEmail({ pitches }: { pitches: Pitch[] }) {
  return (
    <>
      <p className="mt-6 text-sm">Hi {demoInvestor.firstName},</p>
      <p className="mt-3 text-sm leading-relaxed">
        {pitches.length
          ? `Here are the coached startups that matched your interests this week.`
          : "No new matches this week. We'll let you know as soon as there are."}
      </p>
      <ul className="mt-6 divide-y divide-[#e5e5e5] rounded-lg border border-[#e5e5e5]">
        {pitches.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-4">
            <CompanyLogo pitch={p} size={40} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{p.company}</p>
              <p className="truncate text-xs text-[#6b6b6b]">
                {p.sector} · {p.country} · {p.canvas.ask}
              </p>
            </div>
            <Link href={`/investors/${p.id}`} className="shrink-0 text-sm font-medium underline">
              Watch
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

function describePrefs(p: InvestorPrefs) {
  const part = (list: string[], all: string) => (list.length ? list.join(", ") : all)
  return `${part(p.sectors, "all sectors")} · ${part(p.regions, "all regions")} · ${part(p.stages, "all stages")}`
}
