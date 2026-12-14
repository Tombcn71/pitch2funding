"use client"

/** Trainingsaanvragen bij de coach (database). */
import type { TrainingRequest } from "./types"
import * as api from "./data"
import { createRemote } from "./remote"

export { TRAINING_TYPES, SLOTS, type TrainingType, type Slot } from "./training-types"
export type { TrainingRequest } from "./types"

const remote = createRemote(async () => ({ list: await api.fetchTrainings() }))
const coachRemote = createRemote(async () => ({ list: await api.fetchAllTrainings() })) // alleen voor de coach

export const trainings = { use: remote.use }
export const coachTrainings = { use: coachRemote.use }

export function requestTraining(input: Omit<TrainingRequest, "id" | "status" | "createdAt">) {
  const req: TrainingRequest = {
    ...input,
    id: Math.random().toString(36).slice(2, 10),
    status: "requested",
    createdAt: new Date().toISOString(),
  }
  remote.local((s) => ({ list: [req, ...s.list] }))
  void remote.send(api.requestTraining(req))
}

export function confirmTraining(id: string) {
  for (const r of [remote, coachRemote])
    r.local((s) => ({
      list: s.list.map((t) => (t.id === id ? { ...t, status: "confirmed" as const, confirmedAt: new Date().toISOString() } : t)),
    }))
  void remote.send(api.confirmTraining(id))
}

export const formatDay = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
