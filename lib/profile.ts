"use client"

/** Bedrijfsprofiel van de startup in "My space" (prototype: localStorage). */
import { useSyncExternalStore } from "react"

export type TeamMember = { name: string; role: string; photo: string }

export type Profile = {
  company: string
  tagline: string
  description: string
  logo: string
  city: string
  country: string
  sector: string
  founded: string
  team: TeamMember[]
  public: boolean // openbaar profiel + vermelding op de homepage
}

export const seedProfile = (): Profile => ({
  company: "GreenRoute",
  tagline: "Shared, electric last-mile delivery for local shops",
  description:
    "GreenRoute makes delivery cheaper and emission-free for independent shops. Our network of electric cargo bikes and neighbourhood micro-hubs bundles deliveries from many shops into one smart route — so a local shop can offer same-day delivery without its own fleet.",
  logo: "/logos/greenroute.svg",
  city: "Valencia",
  country: "Spain",
  sector: "Logistics",
  founded: "2024",
  public: false,
  team: [
    { name: "Ana García", role: "CEO & co-founder · ex-Glovo operations", photo: "/team/greenroute-1.jpg" },
    { name: "Javier Moreno", role: "CTO & co-founder · 10 years logistics software", photo: "/team/greenroute-2.jpg" },
    { name: "Lucía Fernández", role: "Head of Operations · runs our 18 riders", photo: "/team/greenroute-3.jpg" },
    { name: "Marc Puig", role: "Head of Growth · onboards the shops", photo: "/team/greenroute-4.jpg" },
  ],
})

const KEY = "pitch-demo-profile-v1"
const listeners = new Set<() => void>()
let cache: Profile | null = null

function load(): Profile {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? { ...seedProfile(), ...JSON.parse(raw) } : seedProfile()
  } catch {
    cache = seedProfile()
  }
  return cache!
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useProfile(): Profile | null {
  return useSyncExternalStore(subscribe, load, () => null)
}

export function getProfile(): Profile {
  return load()
}

export function saveProfile(next: Profile) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((l) => l())
}

export function resetProfile() {
  saveProfile(seedProfile())
}
