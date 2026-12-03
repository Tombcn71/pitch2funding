"use client"

import type { Pitch } from "./store"
import { createLocalStore } from "./local-store"
import { coach } from "./coach"
import { canvasFields } from "./pitch-canvas"
import { TRAINING_TYPES, SLOTS, formatDay, type TrainingRequest } from "./trainings"

export type Notification = {
  id: string
  title: string
  body?: string
  href: string
  at: string
  unread: boolean
  icon: { kind: "coach" }
}

/** Wanneer de startup voor het laatst zijn meldingen las. */
export const startupInbox = createLocalStore("pitch-demo-startup-inbox-v1", () => ({
  seenAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
}))

/** Meldingen voor de startup: feedback, ready to apply, bevestigde trainingen. */
export function startupNotifications(pitches: Pitch[], seenAt: string, trainingList: TrainingRequest[] = []): Notification[] {
  const out: Notification[] = []
  for (const t of trainingList) {
    if (!t.mine || t.status !== "confirmed" || !t.confirmedAt) continue
    out.push({
      id: `tr-${t.id}`,
      title: `${coach.firstName} confirmed your ${TRAINING_TYPES[t.type].title.toLowerCase()}`,
      body: `${formatDay(t.date)} · ${SLOTS[t.slot].toLowerCase()} · ${t.format === "online" ? "online" : "in person"}`,
      href: "/space#trainings",
      at: t.confirmedAt,
      unread: t.confirmedAt > seenAt,
      icon: { kind: "coach" },
    })
  }
  for (const p of pitches.filter((x) => x.mine)) {
    const label = (s: string) => canvasFields.find((f) => f.key === s)?.label ?? (s === "script" ? "your script" : "your pitch")
    for (const f of p.feedback) {
      out.push({
        id: `fb-${f.id}`,
        title: `${coach.firstName} left feedback on ${label(f.section).toLowerCase()}`,
        body: p.title,
        href: `/space/${p.id}?tab=feedback`,
        at: f.createdAt,
        unread: f.createdAt > seenAt,
        icon: { kind: "coach" },
      })
    }
    if (p.status === "investment_ready" && p.readyAt) {
      out.push({
        id: `ready-${p.id}`,
        title: `${coach.firstName} marked your pitch ready to apply`,
        body: p.title,
        href: `/space/${p.id}?tab=feedback`,
        at: p.readyAt,
        unread: p.readyAt > seenAt,
        icon: { kind: "coach" },
      })
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at))
}
