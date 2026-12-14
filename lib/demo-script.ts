import type { PitchCanvas } from "./pitch-canvas"

/** Voorbeeldscript zonder AI: de antwoorden op de vragen van het Pitch Canvas, in volgorde. Voor demo-modus (geen API-sleutel) en demodata. */
export function demoScript(c: PitchCanvas, _hook?: string): string {
  const part = (title: string, text: string) => (text.trim() ? `## ${title}\n${text.trim()}\n\n` : "")
  return (
    part("In one sentence", c.oneliner) +
    part("The pain", c.problem) +
    part("The product", c.solution) +
    part("Demo", c.demo) +
    part("What makes it unique", c.uniqueness) +
    part("Traction", c.traction) +
    part("Business model", c.business) +
    part("Investment", c.ask) +
    part("The team", c.team) +
    part("Why us", c.why) +
    part("Call to action", c.cta)
  ).trim()
}
