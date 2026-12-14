/**
 * Spraakherkenning verbeteren voor onze woorden. De browser kent "pitch" niet goed en hoort vaak "bitch".
 * 1. Uit de gokjes van de browser kiezen we het gokje met de meeste woorden van ons.
 * 2. Daarna corrigeren we bekende vergissingen.
 */
const VOCAB = [
  "pitch", "pitches", "pitching", "startup", "startups", "accelerator", "accelerators", "funding", "investor", "investors",
  "teleprompter", "founder", "founders", "traction", "seed", "pre-seed", "demo day", "revenue", "market", "customers",
]

// Vergissingen: [fout, goed]. Alleen woorden die in een pitch bijna nooit echt bedoeld zijn.
const FIXES: [RegExp, string][] = [
  [/\bbitch(es)?\b/gi, "pitch$1"],
  [/\bbitching\b/gi, "pitching"],
  [/\bstart[ -]ups\b/gi, "startups"],
  [/\bstart[ -]up\b/gi, "startup"],
  [/\bexcelerators?\b/gi, "accelerator"],
  [/\bpitch (2|to) funding\b/gi, "Pitch2Funding"],
]

const keepCase = (from: string, to: string) => (from[0] && from[0] === from[0].toUpperCase() && from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to)

/** Bekende vergissingen rechtzetten. */
export function fixSpeech(text: string): string {
  let out = text
  for (const [re, to] of FIXES) out = out.replace(re, (m: string, g1?: string) => keepCase(m, to.replace("$1", typeof g1 === "string" && /^es$/i.test(g1) ? g1 : "")))
  return out
}

const score = (t: string) => {
  const low = t.toLowerCase()
  let n = 0
  for (const w of VOCAB) if (low.includes(w)) n += 2
  if (/\bbitch/.test(low)) n -= 4 // dit is bijna altijd een verhoring van "pitch"
  return n
}

/** Beste gokje van de browser voor deze zin. */
export function pickBest(alternatives: string[]): string {
  let best = alternatives[0] ?? ""
  let bestScore = score(best)
  for (const a of alternatives.slice(1)) {
    const s = score(a)
    if (s > bestScore) {
      best = a
      bestScore = s
    }
  }
  return fixSpeech(best)
}
