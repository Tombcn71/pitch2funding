/** Gedeelde types voor server en browser. */
import type { PitchCanvas } from "./pitch-canvas"
import type { Slot, TrainingType } from "./training-types"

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

export type TeamMember = { name: string; role: string; photo: string }

export type Pitch = {
  id: string
  /** true = van de ingelogde gebruiker (wordt door de server ingevuld) */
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
  public?: boolean // zichtbaar op de homepage + openbaar profiel
  tagline?: string // één zin voor de openbare lijst
  school?: string // alleen op de openbare weergave
  logo?: string // uit het bedrijfsprofiel
  team?: TeamMember[] // uit het bedrijfsprofiel
  applause?: number
  invites?: Invite[]
  videoUrl?: string // link naar de pitchvideo (YouTube, Vimeo, Loom…)
  createdAt: string
  updatedAt: string
}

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

/** Persoonlijke instellingen: wanneer meldingen gelezen zijn + voorkeuren van accelerators. */
export type ProgrammePrefs = {
  sectors: string[]
  regions: string[]
  stages: string[]
  frequency: "instant" | "weekly" | "off"
}
export type UserState = {
  inboxSeenAt: string
  programme: { prefs: ProgrammePrefs; seenAt: string }
}
