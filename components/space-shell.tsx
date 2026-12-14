"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { Captions, FileText, ListChecks, MessageSquare, GraduationCap, Menu, Rocket, ScrollText, Video, X, type LucideIcon } from "lucide-react"
import { usePitches } from "@/lib/store"
import { NotificationBell } from "./notification-bell"
import { startupInbox, startupNotifications } from "@/lib/notifications"
import { trainings } from "@/lib/trainings"

type Item = { label: string; href: string; icon: LucideIcon; active: boolean; hint?: string }

/** Dashboard met een vaste zijbalk: menu links, de pagina rechts. */
export function SpaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const params = useSearchParams()
  const all = usePitches()
  const inbox = startupInbox.use()
  const training = trainings.use()
  const [open, setOpen] = useState(false)

  // Menu sluit bij het kiezen van een pagina en met Escape
  useEffect(() => {
    setOpen(false)
    // Nieuwe pagina uit het menu: altijd bovenaan beginnen (behalve bij een anker zoals #record)
    if (!window.location.hash) window.scrollTo({ top: 0 })
  }, [pathname])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", esc)
    return () => document.removeEventListener("keydown", esc)
  }, [])

  const mine = (all ?? []).filter((p) => p.mine)
  // Nieuwste pitch met een script, anders gewoon de nieuwste pitch
  const practisable = mine.find((p) => p.versions.length > 0) ?? mine[0]
  const noPitch = "Make a pitch first"

  const isPitches = pathname === "/space" || (/^\/space\/[^/]+$/.test(pathname) && !["/space/live", "/space/startup", "/space/coach"].includes(pathname))
  // Staan we in een pitch? Dan komt het menu van die pitch erbij (vervangt de tabbalk)
  const pitchId = /^\/space\/([^/]+)$/.exec(pathname)?.[1]
  const openPitch = pitchId && !["live", "startup", "coach"].includes(pitchId) ? mine.find((p) => p.id === pitchId) : undefined
  const tab = params.get("tab") ?? "canvas"
  const thisPitch: Item[] = openPitch
    ? [
        { label: "Questions", href: `/space/${openPitch.id}?tab=canvas`, icon: ListChecks, active: tab === "canvas" },
        { label: "Script", href: `/space/${openPitch.id}?tab=script`, icon: FileText, active: tab === "script" },
        { label: "Practise", href: `/space/${openPitch.id}?tab=practice`, icon: ScrollText, active: tab === "practice" },
        { label: openPitch.feedback.length ? `Feedback (${openPitch.feedback.length})` : "Feedback", href: `/space/${openPitch.id}?tab=feedback`, icon: MessageSquare, active: tab === "feedback" },
      ]
    : []

  const groups: { title: string; items: Item[] }[] = [
    {
      title: "Create",
      items: [
        { label: "Pitches", href: "/space", icon: FileText, active: isPitches },
        { label: "Train", href: practisable ? `/space/${practisable.id}?tab=practice` : "/space", icon: ScrollText, active: false, hint: practisable ? undefined : noPitch },
        { label: "Record", href: practisable ? `/space/${practisable.id}?tab=practice#record` : "/space", icon: Video, active: false, hint: practisable ? undefined : noPitch },
        { label: "Pitch live", href: "/space/live", icon: Captions, active: pathname === "/space/live" },
      ],
    },
    ...(thisPitch.length ? [{ title: "This pitch", items: thisPitch }] : []),
    {
      title: "Manage",
      items: [
        { label: "Startup", href: "/space/startup", icon: Rocket, active: pathname === "/space/startup" },
        { label: "Coach", href: "/space/coach", icon: GraduationCap, active: pathname === "/space/coach" },
      ],
    },
  ]

  const bell =
    all && inbox && training ? (
      <NotificationBell
        items={startupNotifications(all, inbox.seenAt, training.list)}
        onSeen={() => startupInbox.update({ seenAt: new Date().toISOString() })}
      />
    ) : null

  const menu = (
    <>
      {groups.map((g) => (
        <nav key={g.title} aria-label={g.title}>
          <p className="px-3 text-xs font-medium uppercase tracking-widest text-muted">{g.title}</p>
          <ul className="mt-2 space-y-0.5">
            {g.items.map((it) => (
              <li key={it.label}>
                <Link
                  href={it.href}
                  title={it.hint}
                  aria-current={it.active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    it.active ? "bg-accent-soft font-medium text-primary" : "text-fg hover:bg-subtle"
                  } ${it.hint ? "opacity-60" : ""}`}
                >
                  <it.icon className="h-4 w-4 shrink-0" />
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </>
  )

  return (
    <div className="flex">
      {/* Zijbalk (desktop) */}
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 flex-col gap-6 border-r border-line px-3 py-6 md:flex">
        {menu}
      </aside>

      {/* Zijbalk (mobiel): schuift open met het hamburgertje */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-6 overflow-y-auto bg-bg px-3 py-4 shadow-2xl">
            <div className="flex items-center justify-between px-1">
              <span className="font-semibold">Menu</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-md hover:bg-subtle">
                <X className="h-5 w-5" />
              </button>
            </div>
            {menu}
            <p className="mt-auto px-3 pb-4 text-xs leading-relaxed text-muted">
              Tip: add Pitch2Funding to your home screen. In your browser, tap Share, then &ldquo;Add to Home Screen&rdquo;.
            </p>
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 pb-24 md:pb-0">
        {bell && <div className="flex justify-end px-4 pt-4 sm:px-8">{bell}</div>}
        {children}
      </div>

      {/* Balk onderin (mobiel): de snelle knoppen */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {[
          groups[0].items[0],
          groups[0].items[1],
          groups[0].items[2],
          groups[0].items[3],
        ].map((it) => (
          <Link
            key={it.label}
            href={it.href}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${it.active ? "font-medium text-primary" : "text-muted"} ${it.hint ? "opacity-60" : ""}`}
          >
            <it.icon className="h-6 w-6" />
            {it.label === "Pitch live" ? "Live" : it.label}
          </Link>
        ))}
        <button
          onClick={() => setOpen(true)}
          aria-label="More"
          aria-expanded={open}
          className="flex cursor-pointer flex-col items-center gap-1 py-2.5 text-[11px] text-muted"
        >
          <Menu className="h-6 w-6" />
          More
        </button>
      </nav>
    </div>
  )
}
