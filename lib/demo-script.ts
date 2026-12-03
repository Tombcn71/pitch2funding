import type { PitchCanvas } from "./pitch-canvas"

/** Voorbeeldscript zonder AI — voor de demo-modus (geen API-key) en de demodata. */
export function demoScript(c: PitchCanvas, hook?: string): string {
  const first = (s: string) => s.trim().split("\n")[0]
  return `## Opening — the hook
${hook?.trim() || `Imagine this: ${first(c.problem)} That is the reality today.`}

## The problem
${c.problem.trim()}

## Our solution
${c.solution.trim()}

## Why us — what makes it unique
${c.uniqueness.trim()}

## The market
${c.market.trim()}

## Traction
${c.traction.trim()}

## Business model
${c.business.trim()}

## The team
${c.team.trim()}

## The ask
${c.ask.trim()}

## Closing
We are not just building a product — we are solving a problem people feel every day. Join us.`
}
