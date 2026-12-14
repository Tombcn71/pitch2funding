"use server"

import { writePitchScript } from "./ai"
import { DEFAULT_LENGTH, PITCH_LENGTHS, type PitchCanvas, type PitchLength } from "./pitch-canvas"

/** Publieke (gratis) generator — geen account nodig. `minutes`: 1, 2 of 3. */
export async function generatePitch(canvas: PitchCanvas, minutes: PitchLength = DEFAULT_LENGTH) {
  const length = PITCH_LENGTHS.includes(minutes) ? minutes : DEFAULT_LENGTH
  const result = await writePitchScript(canvas, length)
  return result.ok ? { ok: true as const, pitch: result.script } : result
}
