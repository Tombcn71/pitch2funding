"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, BadgeCheck, Mail, SlidersHorizontal } from "lucide-react"
import { usePitches } from "@/lib/store"
import { Loading, PageHeader } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { CompanyLogo } from "@/components/company-logo"
import { NotificationBell } from "@/components/notification-bell"
import { demoInvestor } from "@/lib/investor"
import { carlos, matches, readyAtOf, stageOf } from "@/lib/investors"
import { investorNotifications } from "@/lib/notifications"

export default function InvestorsPage() {
  const all = usePitches()
  const me = carlos.use()
  const [view, setView] = useState<"for-you" | "all">("for-you")
  // "Nieuw" bepalen t.o.v. het moment dat de pagina openging, zodat labels niet verdwijnen bij openen van de bel
  const [newSince] = useState(() => (typeof window === "undefined" ? "" : carlos.get().seenAt))
  if (!all || !me) return <Loading />

  const ready = all.filter((p) => p.status === "investment_ready").sort((a, b) => readyAtOf(b).localeCompare(readyAtOf(a)))
  const forYou = ready.filter((p) => matches(p, me.prefs))
  const list = view === "for-you" ? forYou : ready
  const notifications = investorNotifications(all, me)
  const newCount = forYou.filter((p) => readyAtOf(p) > newSince).length
  const requestedCount = ready.filter((p) => p.introRequests.includes(demoInvestor.name)).length

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 flex items-center gap-4 rounded-xl border border-line p-5">
        <Avatar src={demoInvestor.photo} name={demoInvestor.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Welcome back, {demoInvestor.firstName}</p>
          <p className="text-sm text-muted">
            {newCount > 0 ? `${newCount} new startup${newCount === 1 ? "" : "s"} for you` : "You're up to date"}
            {requestedCount > 0 && ` · ${requestedCount} intro${requestedCount === 1 ? "" : "s"} requested`}
          </p>
        </div>
        <NotificationBell
          items={notifications}
          onSeen={() => carlos.update({ seenAt: new Date().toISOString() })}
          footer={
            <Link href="/investors/settings" className="text-muted hover:text-fg">
              Notification settings
            </Link>
          }
        />
      </div>

      <PageHeader eyebrow="Investor view" title="Deal flow">
        <div className="flex gap-2">
          <Link href="/investors/email" className="btn-secondary">
            <Mail className="h-4 w-4" /> <span className="hidden sm:inline">Email preview</span>
          </Link>
          <Link href="/investors/settings" className="btn-secondary">
            <SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Preferences</span>
          </Link>
        </div>
      </PageHeader>
      <p className="mt-3 max-w-2xl text-muted">
        Coached pitches, ready for investors. You get a notification as soon as a startup that matches your
        interests is ready — watch whenever it suits you.
      </p>

      <div className="mt-8 flex gap-2 overflow-x-auto">
        {[
          { key: "for-you" as const, label: `For you (${forYou.length})` },
          { key: "all" as const, label: `All startups (${ready.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setView(t.key)}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
              view === t.key ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-line p-10 text-center text-muted">
          {view === "for-you" ? (
            <>
              No startups match your preferences yet.{" "}
              <Link href="/investors/settings" className="text-fg underline underline-offset-4">
                Adjust preferences
              </Link>
            </>
          ) : (
            "No investment-ready pitches yet. Mark one as ready in the coach dashboard."
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {list.map((p) => {
            const isNew = matches(p, me.prefs) && readyAtOf(p) > newSince
            const requested = p.introRequests.includes(demoInvestor.name)
            return (
              <Link
                key={p.id}
                href={`/investors/${p.id}`}
                className="group flex flex-col rounded-xl border border-line p-6 transition-colors hover:border-fg"
              >
                <div className="flex items-start justify-between gap-3">
                  <CompanyLogo pitch={p} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold">{p.company}</p>
                    <p className="text-sm text-muted">
                      {p.sector} · {p.country} · {stageOf(p)}
                    </p>
                  </div>
                  {isNew ? (
                    <span className="shrink-0 rounded-full bg-fg px-2.5 py-0.5 text-xs font-medium text-bg">New</span>
                  ) : requested ? (
                    <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">Intro requested</span>
                  ) : (
                    <BadgeCheck className="h-5 w-5 shrink-0" aria-label="Coached pitch" />
                  )}
                </div>
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed">{p.canvas.solution}</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-sm">
                  <div>
                    <dt className="text-muted">Traction</dt>
                    <dd className="mt-0.5 line-clamp-2">{p.canvas.traction}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">The ask</dt>
                    <dd className="mt-0.5 line-clamp-2">{p.canvas.ask}</dd>
                  </div>
                </dl>
                <p className="mt-5 flex items-center gap-1 text-sm font-medium">
                  Watch pitch <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
