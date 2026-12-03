"use client"

import type { Pitch } from "./store"
import { createLocalStore } from "./local-store"
import { coach } from "./coach"
import { canvasFields } from "./pitch-canvas"
import { TRAINING_TYPES, SLOTS, formatDay, type TrainingRequest } from "./trainings"
import { demoProgramme, invitesFrom, isReady, matches, regionOf, stageOf, type ProgrammePrefs } from "./accelerator"

export type Notification = {
  id: string
  title: string
  body?: string
  href: string
  at: string
  unread: boolean
  icon: { kind: "coach" } | { kind: "org"; name: string } | { kind: "pitch"; pitch: Pitch }
}

/** Wanneer de startup voor het laatst zijn meldingen las. */
export const startupInbox = createLocalStore("pitch-demo-startup-inbox-v1", () => ({
  seenAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
}))

/** Meldingen voor het acceleratorprogramma: nieuwe startups, ready to apply, reacties op uitnodigingen. */
export function programmeNotifications(pitches: Pitch[], state: { prefs: ProgrammePrefs; seenAt: string }): Notification[] {
  const out: Notification[] = []
  for (const p of pitches) {
    const where = regionOf(p.country) === "Spain" ? "Spain" : p.country
    if (matches(p, state.prefs)) {
      out.push({
        id: `new-${p.id}`,
        title: `New startup: ${p.company}`,
        body: `${p.sector} · ${where} · ${stageOf(p)}`,
        href: `/accelerators/${p.id}`,
        at: p.createdAt,
        unread: p.createdAt > state.seenAt,
        icon: { kind: "pitch", pitch: p },
      })
      if (isReady(p) && p.readyAt) {
        out.push({
          id: `ready-${p.id}`,
          title: `${p.company} is ready to apply`,
          body: `Coached by ${coach.name}`,
          href: `/accelerators/${p.id}`,
          at: p.readyAt,
          unread: p.readyAt > state.seenAt,
          icon: { kind: "pitch", pitch: p },
        })
      }
    }
    for (const i of invitesFrom(p, demoProgramme.name)) {
      if (!i.response || !i.respondedAt) continue
      out.push({
        id: `resp-${i.id}`,
        title: `${p.company} ${i.response === "accepted" ? "accepted" : "declined"} your invitation`,
        body: i.title,
        href: `/accelerators/${p.id}`,
        at: i.respondedAt,
        unread: i.respondedAt > state.seenAt,
        icon: { kind: "pitch", pitch: p },
      })
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at))
}

/** Meldingen voor de startup: feedback, ready to apply, bevestigde trainingen, uitnodigingen. */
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
    for (const i of p.invites ?? []) {
      out.push({
        id: `inv-${i.id}`,
        title: `${i.programme} invited you`,
        body: i.title,
        href: "/space#invitations",
        at: i.at,
        unread: i.at > seenAt,
        icon: { kind: "org", name: i.programme },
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
