"use client"

/** Persoonlijke instellingen (database): meldingen gelezen + voorkeuren van accelerators. */
import type { ProgrammePrefs, UserState } from "./types"
import * as api from "./data"
import { createRemote } from "./remote"

const state = createRemote(api.fetchUserState)

function save(fn: (s: UserState) => UserState) {
  state.local(fn)
  const next = state.get()
  if (next) void state.send(api.saveUserState(next))
}

/** Wanneer de startup voor het laatst zijn meldingen las. */
export const startupInbox = {
  use: () => {
    const s = state.use()
    return s ? { seenAt: s.inboxSeenAt } : null
  },
  update: ({ seenAt }: { seenAt: string }) => save((s) => ({ ...s, inboxSeenAt: seenAt })),
}

/** Voorkeuren van het acceleratorprogramma + wanneer het zijn meldingen las. */
export const programmeState = {
  use: () => state.use()?.programme ?? null,
  get: () => state.get()?.programme ?? null,
  update: (patch: Partial<{ prefs: ProgrammePrefs; seenAt: string }>) =>
    save((s) => ({ ...s, programme: { ...s.programme, ...patch } })),
}
