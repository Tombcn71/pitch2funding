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
/** Activiteit van investeerders op een pitch (voor meldingen aan de startup). */
export type InvestorEvent = { type: "view" | "intro"; investor: string; at: string }

export type Pitch = {
  id: string
  /** true = van de startup die nu ingelogd "is" (de demo-gebruiker) */
  mine: boolean
  company: string
  founder: string
  country: string
  sector: string
  title: string
  canvas: PitchCanvas
  status: PitchStatus
  pitchDate: string | null
  versions: Version[] // nieuwste eerst
  feedback: Feedback[] // oudste eerst
  introRequests: string[] // namen van investeerders
  stage?: string // "Pre-seed" | "Seed" | "Series A"
  readyAt?: string // moment waarop de coach hem "investment ready" maakte
  events?: InvestorEvent[]
  public?: boolean // zichtbaar op de homepage + openbaar profiel (andere startups; eigen startup: via profiel)
  tagline?: string // één zin voor de openbare lijst
  applause?: number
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
      introRequests: [],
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
      // Nieuw klaar = nieuwe melding voor passende investeerders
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
  requestIntro(id: string, investor: string) {
    update(id, (p) =>
      p.introRequests.includes(investor)
        ? {}
        : {
            introRequests: [...p.introRequests, investor],
            events: [...(p.events ?? []), { type: "intro", investor, at: now() }],
          },
    )
  },
  /** Investeerder bekijkt een pitch; max. één "view" per uur per investeerder. */
  recordView(id: string, investor: string) {
    const pitch = load().find((p) => p.id === id)
    if (!pitch) return
    const recent = (pitch.events ?? []).some(
      (e) => e.type === "view" && e.investor === investor && Date.now() - new Date(e.at).getTime() < 3_600_000,
    )
    if (recent) return
    // Geen updatedAt-wijziging: bekijken is geen bewerking
    save(load().map((p) => (p.id === id ? { ...p, events: [...(p.events ?? []), { type: "view", investor, at: now() }] } : p)))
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
