"use client"

import type { Pitch } from "./store"
import { createLocalStore } from "./local-store"
import { carlos, matches, matchingInvestors, readyAtOf, regionOf, stageOf, type InvestorPrefs } from "./investors"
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
  icon: { kind: "pitch"; pitch: Pitch } | { kind: "coach" } | { kind: "investor"; name: string }
}

/** Wanneer de startup voor het laatst zijn meldingen las. */
export const startupInbox = createLocalStore("pitch-demo-startup-inbox-v1", () => ({
  seenAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
}))

/** Meldingen voor de investeerder: nieuwe startups die bij zijn voorkeuren passen. */
export function investorNotifications(pitches: Pitch[], state: { prefs: InvestorPrefs; seenAt: string }): Notification[] {
  return pitches
    .filter((p) => matches(p, state.prefs))
    .map((p) => ({
      id: `ready-${p.id}`,
      title: `New startup: ${p.company}`,
      body: `${p.sector} · ${regionOf(p.country) === "Spain" ? "Spain" : p.country} · ${stageOf(p)}`,
      href: `/investors/${p.id}`,
      at: readyAtOf(p),
      unread: readyAtOf(p) > state.seenAt,
      icon: { kind: "pitch" as const, pitch: p },
    }))
    .sort((a, b) => b.at.localeCompare(a.at))
}

/** Meldingen voor de startup: feedback, investment ready, bekeken, introductie gevraagd. */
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
  const carlosPrefs = carlos.get().prefs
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
      const n = matchingInvestors(p, carlosPrefs).length
      out.push({
        id: `ready-${p.id}`,
        title: "Your pitch is investment ready",
        body: `Shared with ${n} matching investor${n === 1 ? "" : "s"}`,
        href: `/space/${p.id}?tab=feedback`,
        at: p.readyAt,
        unread: p.readyAt > seenAt,
        icon: { kind: "coach" },
      })
    }
    for (const e of p.events ?? []) {
      out.push({
        id: `ev-${p.id}-${e.type}-${e.investor}-${e.at}`,
        title: e.type === "view" ? `${e.investor} watched your pitch` : `${e.investor} requested an introduction`,
        body: p.title,
        href: `/space/${p.id}?tab=feedback`,
        at: e.at,
        unread: e.at > seenAt,
        icon: { kind: "investor", name: e.investor },
      })
    }
  }
  return out.sort((a, b) => b.at.localeCompare(a.at))
}
