"use server"

import { writePitchScript } from "./ai"
import type { PitchCanvas } from "./pitch-canvas"

/** Publieke (gratis) generator — geen account nodig. */
export async function generatePitch(canvas: PitchCanvas) {
  const result = await writePitchScript(canvas)
  return result.ok ? { ok: true as const, pitch: result.script } : result
}
