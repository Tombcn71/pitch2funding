"use client"

/** Pitches: opgeslagen in de database (zie lib/data.ts), in de browser bijgehouden voor snelheid. */
import type { PitchCanvas } from "./pitch-canvas"
import type { Invite, Pitch, PitchStatus, Version } from "./types"
import * as api from "./data"
import { createRemote } from "./remote"
import { coach } from "./coach"

export type { Feedback, Invite, Pitch, PitchStatus, Version } from "./types"

const pitches = createRemote(api.fetchPitches)

/** Alle pitches die deze gebruiker mag zien; `null` tijdens laden. */
export function usePitches(): Pitch[] | null {
  return pitches.use()
}

export function usePitch(id: string): Pitch | null | undefined {
  const all = usePitches()
  if (!all) return undefined // laden
  return all.find((p) => p.id === id) ?? null
}

export const refreshPitches = () => pitches.refresh()

/** Werk van teamgenoten ophalen, behalve als er nog eigen wijzigingen klaarstaan. */
export const syncTeam = () => {
  if (!pending.size) void pitches.refresh()
}

export const uid = () => Math.random().toString(36).slice(2, 10)
const now = () => new Date().toISOString()

function patchLocal(id: string, fn: (p: Pitch) => Partial<Pitch>) {
  pitches.local((all) => all.map((p) => (p.id === id ? { ...p, ...fn(p) } : p)))
}

/** Typen in titel of canvas: niet bij elke toets opslaan, maar even wachten. */
const pending = new Map<string, { patch: Partial<Pitch>; timer: ReturnType<typeof setTimeout> }>()
function saveSoon(id: string, patch: Partial<Pick<Pitch, "title" | "canvas" | "pitchDate" | "videoUrl">>) {
  const prev = pending.get(id)
  if (prev) clearTimeout(prev.timer)
  const merged: Partial<Pitch> = { ...prev?.patch, ...patch }
  if (patch.canvas) merged.canvas = { ...prev?.patch.canvas, ...patch.canvas } as Pitch["canvas"]
  const timer = setTimeout(() => {
    pending.delete(id)
    void pitches.send(api.updatePitch(id, merged))
  }, 600)
  pending.set(id, { patch: merged, timer })
}

export const store = {
  /** Nieuwe pitch van de ingelogde startup; geeft het id terug zodra hij is opgeslagen. */
  async createPitch(input: { canvas: PitchCanvas; title?: string; script?: string }): Promise<string> {
    const id = uid()
    const created = await api.createPitch({ id, canvas: input.canvas, title: input.title ?? "", script: input.script })
    pitches.local((all) => [created, ...all.filter((p) => p.id !== id)])
    return id
  },
  update(id: string, patch: Partial<Pick<Pitch, "title" | "canvas" | "pitchDate" | "videoUrl">>) {
    const before = pitches.get()?.find((p) => p.id === id)?.canvas
    patchLocal(id, () => ({ ...patch, updatedAt: now() }))
    // Alleen de vakken die echt veranderden meesturen (teamleden werken tegelijk)
    const changed =
      patch.canvas && before
        ? (Object.fromEntries(Object.entries(patch.canvas).filter(([k, v]) => v !== before[k as keyof PitchCanvas])) as PitchCanvas)
        : patch.canvas
    saveSoon(id, patch.canvas ? { ...patch, canvas: changed } : patch)
  },
  addVersion(id: string, script: string, source: Version["source"]) {
    const version: Version = { id: uid(), script, source, createdAt: now() }
    patchLocal(id, (p) => ({ versions: [version, ...p.versions], updatedAt: now() }))
    void pitches.send(api.addVersion(id, version))
  },
  requestReview(id: string) {
    patchLocal(id, () => ({ status: "in_review" }))
    void pitches.send(api.requestReview(id))
  },
  setStatus(id: string, status: PitchStatus) {
    patchLocal(id, (p) => ({
      status,
      readyAt: status === "investment_ready" ? (p.status === "investment_ready" ? p.readyAt : now()) : p.readyAt,
    }))
    void pitches.send(api.setStatus(id, status))
  },
  addFeedback(id: string, section: string, body: string) {
    const fb = { id: uid(), section, body, author: coach.name, createdAt: now() }
    patchLocal(id, (p) => ({ feedback: [...p.feedback, fb] }))
    void pitches.send(api.addFeedback(id, fb))
  },
  deleteFeedback(id: string, feedbackId: string) {
    patchLocal(id, (p) => ({ feedback: p.feedback.filter((f) => f.id !== feedbackId) }))
    void pitches.send(api.deleteFeedback(id, feedbackId))
  },
  invite(id: string, input: Omit<Invite, "id" | "at" | "response" | "respondedAt">) {
    const inv: Invite = { ...input, id: uid(), at: now() }
    patchLocal(id, (p) => ({ invites: [...(p.invites ?? []), inv] }))
    void pitches.send(api.invite(id, inv))
  },
  respondToInvite(id: string, inviteId: string, response: "accepted" | "declined") {
    patchLocal(id, (p) => ({
      invites: (p.invites ?? []).map((i) => (i.id === inviteId ? { ...i, response, respondedAt: now() } : i)),
    }))
    void pitches.send(api.respondToInvite(id, inviteId, response))
  },
  applaud(id: string) {
    patchLocal(id, (p) => ({ applause: (p.applause ?? 0) + 1 }))
    void pitches.send(api.applaud(id))
  },
  deletePitch(id: string) {
    pitches.local((all) => all.filter((p) => p.id !== id))
    void pitches.send(api.deletePitch(id))
  },
}
