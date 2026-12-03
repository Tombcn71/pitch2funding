"use client"

/** Bedrijfsprofiel van de ingelogde startup (database). */
import type { Profile } from "./types"
import * as api from "./data"
import { createRemote } from "./remote"
import { refreshPitches } from "./store"

export type { Profile, TeamMember } from "./types"

const profile = createRemote(api.fetchProfile)

export function useProfile(): Profile | null {
  return profile.use()
}

const empty: Profile = {
  company: "",
  tagline: "",
  description: "",
  logo: "",
  city: "",
  country: "Spain",
  sector: "",
  founded: "",
  team: [],
  public: false,
}

export function getProfile(): Profile {
  return profile.get() ?? empty
}

export async function saveProfile(next: Profile) {
  profile.local(() => next)
  await profile.send(api.saveProfile(next))
  await refreshPitches() // bedrijfsgegevens staan ook op de pitches
}
