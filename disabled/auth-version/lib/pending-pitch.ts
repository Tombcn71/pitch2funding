"use client"

import type { PitchCanvas } from "./pitch-canvas"

/** Pitch die iemand zonder account maakte; wordt na het aanmelden in "My space" gezet. */
export type PendingPitch = { canvas: PitchCanvas; script: string; title: string }

const KEY = "pitch-pending-save"

export function savePending(p: PendingPitch) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {}
}

export function readPending(): PendingPitch | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as PendingPitch) : null
  } catch {
    return null
  }
}

export function clearPending() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}
