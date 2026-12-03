"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import type { Notification } from "@/lib/notifications"
import { timeAgo } from "@/lib/investors"
import { coach } from "@/lib/coach"
import { demoInvestor } from "@/lib/investor"
import { Avatar } from "./avatar"
import { CompanyLogo } from "./company-logo"

/** Belletje met meldingen. Bij openen worden ze als gelezen gemarkeerd (`onSeen`). */
export function NotificationBell({
  items,
  onSeen,
  footer,
}: {
  items: Notification[]
  onSeen: () => void
  footer?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [snapshot, setSnapshot] = useState<Notification[]>([])
  const ref = useRef<HTMLDivElement>(null)
  const unread = items.filter((i) => i.unread).length

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", esc)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      setSnapshot(items) // toon "nieuw" zoals het was op het moment van openen
      onSeen()
    }
    setOpen(!open)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggle}
        aria-label={`Notifications${unread ? ` (${unread} new)` : ""}`}
        aria-expanded={open}
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line hover:bg-subtle"
      >
        <Bell className="h-4.5 w-4.5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-fg px-1 text-[11px] font-semibold text-bg">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-[23rem] overflow-hidden max-sm:fixed max-sm:inset-x-4 max-sm:top-28 max-sm:mt-0 max-sm:w-auto rounded-xl border border-line bg-bg shadow-2xl">
          <p className="border-b border-line px-4 py-3 text-sm font-semibold">Notifications</p>
          {snapshot.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">Nothing new yet.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {snapshot.map((n) => (
                <li key={n.id}>
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className={`flex gap-3 px-4 py-3 hover:bg-subtle ${n.unread ? "" : "opacity-70"}`}
                  >
                    <NotificationIcon n={n} />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm leading-snug ${n.unread ? "font-semibold" : ""}`}>{n.title}</p>
                      {n.body && <p className="truncate text-xs text-muted">{n.body}</p>}
                      <p className="mt-0.5 text-xs text-muted">{timeAgo(n.at)}</p>
                    </div>
                    {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-fg" aria-label="New" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {footer && <div className="border-t border-line px-4 py-3 text-sm">{footer}</div>}
        </div>
      )}
    </div>
  )
}

function NotificationIcon({ n }: { n: Notification }) {
  if (n.icon.kind === "pitch") return <CompanyLogo pitch={n.icon.pitch} size={32} />
  if (n.icon.kind === "coach") return <Avatar src={coach.photo} name={coach.name} size={32} />
  const name = n.icon.name
  return <Avatar src={name === demoInvestor.name ? demoInvestor.photo : undefined} name={name} size={32} />
}
