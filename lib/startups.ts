"use client"

import type { Pitch } from "./store"
import type { Profile } from "./profile"

/** Openbare vermelding van een startup (zonder cijfers of de volledige pitch). */
export type PublicStartup = {
  id: string // pitch-id, gebruikt in /startups/[id]
  mine: boolean
  company: string
  tagline: string
  description: string
  sector: string
  country: string
  city?: string
  school?: string
  stage: string
  founder: string
  joinedAt: string
  applause: number
  pitch: Pitch
}

/** Startups die zelf voor een openbaar profiel hebben gekozen, nieuwste eerst. */
export function publicStartups(pitches: Pitch[], profile: Profile): PublicStartup[] {
  const list: PublicStartup[] = []
  const mine = pitches.filter((p) => p.mine)
  if (profile.public && mine.length) {
    const p = mine[mine.length - 1] // eerste pitch = moment van aanmelden
    list.push({
      id: p.id,
      mine: true,
      company: profile.company,
      tagline: profile.tagline,
      description: profile.description,
      sector: profile.sector,
      country: profile.country,
      stage: p.stage ?? "Seed",
      founder: profile.team[0]?.name ?? p.founder,
      joinedAt: p.createdAt,
      applause: mine.reduce((n, x) => n + (x.applause ?? 0), 0),
      pitch: p,
    })
  }
  for (const p of pitches) {
    if (p.mine || !p.public) continue
    list.push({
      id: p.id,
      mine: false,
      company: p.company,
      tagline: p.tagline ?? p.canvas.solution.split(".")[0],
      description: p.canvas.solution,
      sector: p.sector,
      country: p.country,
      city: p.city,
      school: p.school,
      stage: p.stage ?? "Seed",
      founder: p.founder,
      joinedAt: p.createdAt,
      applause: p.applause ?? 0,
      pitch: p,
    })
  }
  return list.sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))
}

/** Of deze browser al applaus gaf (1x per startup). */
const KEY = "pitch-demo-applauded"
export function hasApplauded(id: string) {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]).includes(id)
  } catch {
    return false
  }
}
export function markApplauded(id: string) {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]
    localStorage.setItem(KEY, JSON.stringify([...new Set([...list, id])]))
  } catch {}
}
