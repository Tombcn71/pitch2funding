"use client"

import { createLocalStore } from "./local-store"
import type { Pitch } from "./store"
import { demoInvestor } from "./investor"

export const SECTORS = ["AgriTech", "EdTech", "FinTech", "HealthTech", "Logistics", "SaaS", "Climate"] as const
export const REGIONS = ["Spain", "Latin America", "Rest of Europe"] as const
export const STAGES = ["Pre-seed", "Seed", "Series A"] as const

export type Frequency = "instant" | "weekly" | "off"
export type InvestorPrefs = { sectors: string[]; regions: string[]; stages: string[]; frequency: Frequency }

const LATAM = ["Argentina", "Brazil", "Chile", "Colombia", "Ecuador", "Mexico", "Peru", "Uruguay"]
export const regionOf = (country: string) =>
  country === "Spain" ? "Spain" : LATAM.includes(country) ? "Latin America" : "Rest of Europe"
export const stageOf = (p: Pitch) => p.stage ?? (/pre-seed/i.test(p.title) ? "Pre-seed" : "Seed")
export const readyAtOf = (p: Pitch) => p.readyAt ?? p.updatedAt

/** Past deze (investment-ready) pitch bij de voorkeuren? Lege lijst = alles. */
export function matches(p: Pitch, prefs: InvestorPrefs) {
  if (p.status !== "investment_ready") return false
  const ok = (list: string[], value: string) => list.length === 0 || list.includes(value)
  return ok(prefs.sectors, p.sector) && ok(prefs.regions, regionOf(p.country)) && ok(prefs.stages, stageOf(p))
}

/** Carlos (de demo-investeerder): voorkeuren + wanneer hij voor het laatst zijn meldingen las. */
export const carlos = createLocalStore("pitch-demo-investor-v1", () => ({
  prefs: {
    sectors: ["FinTech", "HealthTech", "Logistics"],
    regions: ["Spain", "Latin America"],
    stages: ["Pre-seed", "Seed"],
    frequency: "instant" as Frequency,
  } as InvestorPrefs,
  seenAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
}))

/** Andere (fictieve) investeerders in het netwerk, om matching te laten zien. */
export const otherInvestors: { name: string; prefs: InvestorPrefs }[] = [
  { name: "Seaside Ventures", prefs: { sectors: ["HealthTech", "Climate"], regions: [], stages: ["Seed", "Series A"], frequency: "weekly" } },
  { name: "Andes Capital", prefs: { sectors: [], regions: ["Latin America"], stages: [], frequency: "instant" } },
  { name: "Iberia Angels", prefs: { sectors: [], regions: ["Spain"], stages: ["Pre-seed", "Seed"], frequency: "weekly" } },
  { name: "Nordic Impact Fund", prefs: { sectors: ["Climate", "Logistics", "AgriTech"], regions: [], stages: ["Seed"], frequency: "weekly" } },
]

/** Alle investeerders die een melding krijgen voor deze pitch. */
export function matchingInvestors(p: Pitch, carlosPrefs: InvestorPrefs) {
  const all = [{ name: demoInvestor.name, prefs: carlosPrefs }, ...otherInvestors]
  return all.filter((i) => i.prefs.frequency !== "off" && matches(p, i.prefs)).map((i) => i.name)
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return "just now"
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  const d = Math.floor(s / 86400)
  return d === 1 ? "yesterday" : `${d} days ago`
}
