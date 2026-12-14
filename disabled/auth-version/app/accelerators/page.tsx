"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, SlidersHorizontal } from "lucide-react"
import { usePitches } from "@/lib/store"
import { Loading, PageHeader, StatusBadge } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { CompanyLogo } from "@/components/company-logo"
import { NotificationBell } from "@/components/notification-bell"
import { invitesFrom, isListed, isReady, matches, programmeState, stageOf } from "@/lib/accelerator"
import { programmeNotifications } from "@/lib/notifications"
import { programmeOf, useOrg } from "@/lib/programme"

type View = "for-you" | "ready" | "all"

export default function AcceleratorsPage() {
  const all = usePitches()
  const me = programmeState.use()
  const org = useOrg()
  const [view, setView] = useState<View>("for-you")
  // "Nieuw" bepalen t.o.v. het moment dat de pagina openging, zodat labels niet verdwijnen bij openen van de bel
  const [newSince, setNewSince] = useState<string | null>(null)
  useEffect(() => {
    if (me && newSince === null) setNewSince(me.seenAt)
  }, [me, newSince])
  if (!all || !me || !org || newSince === null) return <Loading />
  const demoProgramme = programmeOf(org)

  const listed = all
    .filter(isListed)
    .sort((a, b) => Number(isReady(b)) - Number(isReady(a)) || b.createdAt.localeCompare(a.createdAt))
  const forYou = listed.filter((p) => matches(p, me.prefs))
  const ready = listed.filter(isReady)
  const list = view === "for-you" ? forYou : view === "ready" ? ready : listed
  const newCount = forYou.filter((p) => p.createdAt > newSince).length
  const invitedCount = listed.filter((p) => invitesFrom(p, demoProgramme.name).length > 0).length
  const { contact } = demoProgramme

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 flex items-center gap-4 rounded-xl border border-line p-5">
        <Avatar src={contact.photo} name={contact.name} size={56} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Welcome back, {contact.firstName}</p>
          <p className="text-sm text-muted">
            {contact.role} · {demoProgramme.name}
          </p>
          <p className="text-sm text-muted">
            {newCount > 0 ? `${newCount} new startup${newCount === 1 ? "" : "s"} for you` : "You're up to date"}
            {invitedCount > 0 && ` · ${invitedCount} invited`}
          </p>
        </div>
        <NotificationBell
          items={programmeNotifications(all, me, org.name)}
          onSeen={() => programmeState.update({ seenAt: new Date().toISOString() })}
          footer={
            <Link href="/accelerators/settings" className="text-muted hover:text-fg">
              Notification settings
            </Link>
          }
        />
      </div>

      <PageHeader eyebrow="Accelerator view" title="Startups">
        <Link href="/accelerators/settings" className="btn-secondary">
          <SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Preferences</span>
        </Link>
      </PageHeader>
      <p className="mt-3 max-w-2xl text-muted">
        Startups and students preparing their pitch for programmes like yours. Get notified when a startup that fits your
        programme joins or is ready to apply, and invite them to your events.
      </p>

      <div className="mt-8 flex gap-2 overflow-x-auto">
        {[
          { key: "for-you" as const, label: `For you (${forYou.length})` },
          { key: "ready" as const, label: `Ready to apply (${ready.length})` },
          { key: "all" as const, label: `All startups (${listed.length})` },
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
              <Link href="/accelerators/settings" className="text-fg underline underline-offset-4">
                Adjust preferences
              </Link>
            </>
          ) : view === "ready" ? (
            "No startups are ready to apply yet."
          ) : (
            "No startups yet."
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {list.map((p) => {
            const isNew = matches(p, me.prefs) && p.createdAt > newSince
            const invites = invitesFrom(p, demoProgramme.name)
            const accepted = invites.some((i) => i.response === "accepted")
            return (
              <Link
                key={p.id}
                href={`/accelerators/${p.id}`}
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
                  ) : invites.length > 0 ? (
                    <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
                      {accepted ? "Accepted" : "Invited"}
                    </span>
                  ) : (
                    <StatusBadge status={p.status} />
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
                  View startup <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
