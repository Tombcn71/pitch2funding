"use client"

import { createLocalStore } from "./local-store"

export { TRAINING_TYPES, SLOTS, type TrainingType, type Slot } from "./training-types"
import type { TrainingType, Slot } from "./training-types"

export type TrainingRequest = {
  id: string
  mine: boolean
  company: string
  pitchId?: string // optioneel: de pitch waar het om gaat
  type: TrainingType
  format: "online" | "in-person"
  date: string // gewenste datum (YYYY-MM-DD)
  slot: Slot
  message: string
  status: "requested" | "confirmed"
  createdAt: string
  confirmedAt?: string
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10)

export const trainings = createLocalStore("pitch-demo-trainings-v1", () => ({
  list: [
    {
      id: "t-agrodata",
      mine: false,
      company: "AgroData",
      pitchId: "agrodata",
      type: "coaching",
      format: "online",
      date: inDays(4),
      slot: "evening",
      message: "We pitch at an accelerator in Bogotá soon. Can we work on the opening and the ask?",
      status: "requested",
      createdAt: daysAgo(1),
    },
    {
      id: "t-pagofacil",
      mine: false,
      company: "PagoFácil",
      pitchId: "pagofacil",
      type: "workshop",
      format: "online",
      date: inDays(9),
      slot: "afternoon",
      message: "Workshop for our 6 founders and sales leads.",
      status: "confirmed",
      createdAt: daysAgo(6),
      confirmedAt: daysAgo(5),
    },
  ] as TrainingRequest[],
}))

export function requestTraining(input: Omit<TrainingRequest, "id" | "status" | "createdAt">) {
  const req: TrainingRequest = {
    ...input,
    id: Math.random().toString(36).slice(2, 10),
    status: "requested",
    createdAt: new Date().toISOString(),
  }
  trainings.set({ list: [req, ...trainings.get().list] })
}

export function confirmTraining(id: string) {
  trainings.set({
    list: trainings.get().list.map((t) =>
      t.id === id ? { ...t, status: "confirmed" as const, confirmedAt: new Date().toISOString() } : t,
    ),
  })
}

export const formatDay = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
