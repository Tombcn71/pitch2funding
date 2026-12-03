"use client"

import { createLocalStore } from "./local-store"
import type { Pitch } from "./store"
import { eventDate, events } from "./events"

/**
 * Acceleratorprogramma dat je in het prototype "bent" op /accelerators.
 * Fictief programma (komt ook voor in de agenda); later krijgt elk programma een eigen login.
 */
export const demoProgramme = {
  name: "Mediterranean Accelerator",
  city: "Barcelona",
  contact: { name: "Laura Pérez", firstName: "Laura", role: "Programme manager", photo: undefined as string | undefined },
}

export type InviteOption = { key: string; title: string; date: string | null; city: string; text: string }

/** Waarvoor het programma kan uitnodigen: eigen events uit de agenda + de volgende cohort. */
export function inviteOptions(): InviteOption[] {
  const own = events
    .filter((e) => e.organizer === demoProgramme.name)
    .map((e) => ({
      key: e.id,
      title: e.title,
      date: eventDate(e).toISOString().slice(0, 10),
      city: e.city,
      text: `${e.type} · ${e.venue}`,
    }))
  return [
    ...own,
    {
      key: "cohort",
      title: "Apply to the Spring 2027 cohort",
      date: null,
      city: demoProgramme.city,
      text: "Invite the startup to apply for the next programme",
    },
  ]
}

export const SECTORS = ["AgriTech", "EdTech", "FinTech", "HealthTech", "Logistics", "SaaS", "Climate"] as const
export const REGIONS = ["Spain", "Latin America", "Rest of Europe"] as const
export const STAGES = ["Pre-seed", "Seed", "Series A"] as const

export type Frequency = "instant" | "weekly" | "off"
export type ProgrammePrefs = { sectors: string[]; regions: string[]; stages: string[]; frequency: Frequency }

const LATAM = ["Argentina", "Brazil", "Chile", "Colombia", "Ecuador", "Mexico", "Peru", "Uruguay"]
export const regionOf = (country: string) =>
  country === "Spain" ? "Spain" : LATAM.includes(country) ? "Latin America" : "Rest of Europe"
export const stageOf = (p: Pitch) => p.stage ?? (/pre-seed/i.test(p.title) ? "Pre-seed" : "Seed")

/** Startups die programma's kunnen zien: alles wat in het systeem staat behalve concepten. */
export const isListed = (p: Pitch) => p.status !== "draft"
export const isReady = (p: Pitch) => p.status === "investment_ready"

/** Past deze startup bij de voorkeuren? Lege lijst = alles. */
export function matches(p: Pitch, prefs: ProgrammePrefs) {
  if (!isListed(p)) return false
  const ok = (list: string[], value: string) => list.length === 0 || list.includes(value)
  return ok(prefs.sectors, p.sector) && ok(prefs.regions, regionOf(p.country)) && ok(prefs.stages, stageOf(p))
}

/** Voorkeuren van het demo-programma + wanneer het voor het laatst zijn meldingen las. */
export const programmeState = createLocalStore("pitch-demo-programme-v1", () => ({
  prefs: {
    sectors: [],
    regions: ["Spain", "Latin America"],
    stages: ["Pre-seed", "Seed"],
    frequency: "instant" as Frequency,
  } as ProgrammePrefs,
  seenAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
}))

export const invitesFrom = (p: Pitch, programme: string) => (p.invites ?? []).filter((i) => i.programme === programme)
