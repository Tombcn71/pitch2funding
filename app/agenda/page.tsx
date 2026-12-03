"use client"

import { useState } from "react"
import Link from "next/link"
import { Clock, MapPin, Monitor } from "lucide-react"
import { events, eventDate, type PitchEvent } from "@/lib/events"
import { coach } from "@/lib/coach"
import { Avatar } from "@/components/avatar"
import { PageHeader } from "@/components/ui"

const TYPES = ["All", "Competition", "Demo day", "Investor evening", "Workshop", "Masterclass"] as const

export default function AgendaPage() {
  const [type, setType] = useState<(typeof TYPES)[number]>("All")
  const list = type === "All" ? events : events.filter((e) => e.type === type)

  // Groeperen per maand
  const groups = new Map<string, PitchEvent[]>()
  for (const e of list) {
    const key = eventDate(e).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    groups.set(key, [...(groups.get(key) ?? []), e])
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <PageHeader eyebrow="Agenda" title="Pitch events in Spain" />
      <p className="mt-3 max-w-2xl text-muted">
        Competitions, demo days and investor evenings across Spain — plus workshops and masterclasses by {coach.firstName}.
      </p>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm ${
              type === t ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {[...groups].map(([month, items]) => (
        <section key={month} className="mt-10">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted">{month}</h2>
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
            {items.map((e) => {
              const d = eventDate(e)
              return (
                <li key={e.id} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
                  <div className="w-12 shrink-0 text-center sm:w-14">
                    <p className="text-xs font-medium uppercase text-muted">{d.toLocaleDateString("en-GB", { weekday: "short" })}</p>
                    <p className="text-2xl font-semibold tabular-nums leading-tight">{d.getDate()}</p>
                    <p className="text-xs text-muted">{d.toLocaleDateString("en-GB", { month: "short" })}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{e.type}</span>
                      {e.byCoach && (
                        <span className="flex items-center gap-1.5 rounded-full bg-fg py-0.5 pr-2 pl-0.5 text-xs font-medium text-bg">
                          <Avatar src={coach.photo} name={coach.name} size={16} /> With {coach.firstName}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-semibold">{e.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{e.description}</p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="flex items-center gap-1">
                        {e.online ? <Monitor className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                        {e.online ? "Online" : `${e.city} · ${e.venue}`}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {e.time}
                      </span>
                      <span>{e.organizer}</span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-subtle p-5">
        <p className="text-sm">Pitching at one of these events? Prepare with {coach.firstName} beforehand.</p>
        <Link href="/space" className="btn-primary">
          Request training
        </Link>
      </div>
      <p className="mt-4 text-xs text-muted">Prototype: example events, not real.</p>
    </div>
  )
}
