"use client"

/**
 * Prototype-opslag: alles staat in localStorage van deze browser.
 * Later vervangen door een echte database + logins.
 */
import { useSyncExternalStore } from "react"
import type { PitchCanvas } from "./pitch-canvas"
import { seedPitches } from "./demo-data"
import { getProfile, resetProfile } from "./profile"

export type PitchStatus = "draft" | "in_review" | "feedback" | "investment_ready"

export type Version = { id: string; script: string; source: "ai" | "edit"; createdAt: string }
export type Feedback = { id: string; section: string; body: string; author: string; createdAt: string }
/** Uitnodiging van een acceleratorprogramma (voor een event of om te solliciteren). */
export type Invite = {
  id: string
  programme: string
  from: string // naam van de persoon bij het programma
  title: string // bv. "Barcelona Tech Demo Day"
  date: string | null // YYYY-MM-DD
  city: string
  message?: string
  at: string
  response?: "accepted" | "declined"
  respondedAt?: string
}

export type Pitch = {
  id: string
  /** true = van de startup die nu ingelogd "is" (de demo-gebruiker) */
  mine: boolean
  company: string
  founder: string
  country: string
  city?: string
  sector: string
  title: string
  canvas: PitchCanvas
  status: PitchStatus
  pitchDate: string | null
  versions: Version[] // nieuwste eerst
  feedback: Feedback[] // oudste eerst
  stage?: string // "Pre-seed" | "Seed" | "Series A"
  readyAt?: string // moment waarop de coach hem "ready to apply" maakte
  public?: boolean // zichtbaar op de homepage + openbaar profiel (andere startups; eigen startup: via profiel)
  tagline?: string // één zin voor de openbare lijst
  applause?: number
  invites?: Invite[]
  createdAt: string
  updatedAt: string
}

const KEY = "pitch-demo-v1"
const listeners = new Set<() => void>()
let cache: Pitch[] | null = null

function load(): Pitch[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as Pitch[]) : seedPitches()
  } catch {
    cache = seedPitches()
  }
  return cache
}

function save(next: Pitch[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

/** Alle pitches; `null` tijdens server-render (nog niet geladen). */
export function usePitches(): Pitch[] | null {
  return useSyncExternalStore(subscribe, load, () => null)
}

export function usePitch(id: string): Pitch | null | undefined {
  const all = usePitches()
  if (!all) return undefined // laden
  return all.find((p) => p.id === id) ?? null
}

export const uid = () => Math.random().toString(36).slice(2, 10)
const now = () => new Date().toISOString()

function update(id: string, fn: (p: Pitch) => Partial<Pitch>) {
  save(load().map((p) => (p.id === id ? { ...p, ...fn(p), updatedAt: now() } : p)))
}

export const store = {
  createPitch(input: { canvas: PitchCanvas; title?: string; script?: string }): string {
    const id = uid()
    const profile = getProfile()
    const pitch: Pitch = {
      id,
      mine: true,
      company: profile.company,
      founder: profile.team[0]?.name ?? "You",
      country: profile.country,
      sector: profile.sector,
      title: input.title || "Untitled pitch",
      canvas: input.canvas,
      status: "draft",
      pitchDate: null,
      versions: input.script ? [{ id: uid(), script: input.script, source: "ai", createdAt: now() }] : [],
      feedback: [],
      createdAt: now(),
      updatedAt: now(),
    }
    save([pitch, ...load()])
    return id
  },
  update(id: string, patch: Partial<Pick<Pitch, "title" | "canvas" | "pitchDate" | "company">>) {
    update(id, () => patch)
  },
  addVersion(id: string, script: string, source: Version["source"]) {
    update(id, (p) => ({ versions: [{ id: uid(), script, source, createdAt: now() }, ...p.versions] }))
  },
  requestReview(id: string) {
    update(id, () => ({ status: "in_review" }))
  },
  setStatus(id: string, status: PitchStatus) {
    update(id, (p) => ({
      status,
      readyAt: status === "investment_ready" ? (p.status === "investment_ready" ? p.readyAt : now()) : p.readyAt,
    }))
  },
  addFeedback(id: string, section: string, body: string) {
    update(id, (p) => ({
      feedback: [...p.feedback, { id: uid(), section, body, author: "Martina Guzman", createdAt: now() }],
    }))
  },
  deleteFeedback(id: string, feedbackId: string) {
    update(id, (p) => ({ feedback: p.feedback.filter((f) => f.id !== feedbackId) }))
  },
  invite(id: string, invite: Omit<Invite, "id" | "at" | "response" | "respondedAt">) {
    // Geen updatedAt-wijziging: uitnodigen is geen bewerking van de pitch
    save(load().map((p) => (p.id === id ? { ...p, invites: [...(p.invites ?? []), { ...invite, id: uid(), at: now() }] } : p)))
  },
  respondToInvite(id: string, inviteId: string, response: "accepted" | "declined") {
    save(
      load().map((p) =>
        p.id === id
          ? { ...p, invites: (p.invites ?? []).map((i) => (i.id === inviteId ? { ...i, response, respondedAt: now() } : i)) }
          : p,
      ),
    )
  },
  applaud(id: string) {
    save(load().map((p) => (p.id === id ? { ...p, applause: (p.applause ?? 0) + 1 } : p)))
  },
  deletePitch(id: string) {
    save(load().filter((p) => p.id !== id))
  },
  reset() {
    resetProfile()
    save(seedPitches())
  },
}
