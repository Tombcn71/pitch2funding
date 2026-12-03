export const canvasFields = [
  { key: "problem", label: "Problem", placeholder: "What problem are you solving?" },
  { key: "solution", label: "Solution", placeholder: "How does your solution work?" },
  { key: "uniqueness", label: "Uniqueness", placeholder: "What makes your solution unique?" },
  { key: "market", label: "Target market", placeholder: "Who is your target audience?" },
  { key: "traction", label: "Traction", placeholder: "What traction do you have so far?" },
  { key: "business", label: "Business model", placeholder: "How will you generate revenue?" },
  { key: "team", label: "Team", placeholder: "Who is part of your team?" },
  { key: "ask", label: "The ask", placeholder: "What are you asking for?" },
] as const

export type CanvasKey = (typeof canvasFields)[number]["key"]
export type PitchCanvas = Record<CanvasKey, string>

export const emptyCanvas = Object.fromEntries(canvasFields.map((f) => [f.key, ""])) as PitchCanvas

/** Zorgt dat onbekende input altijd een geldig canvas oplevert. */
export function toCanvas(input: unknown): PitchCanvas {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>
  return Object.fromEntries(
    canvasFields.map((f) => [f.key, typeof src[f.key] === "string" ? (src[f.key] as string).slice(0, 4000) : ""]),
  ) as PitchCanvas
}

export const statusLabels = {
  draft: "Draft",
  in_review: "In review",
  feedback: "Feedback received",
  investment_ready: "Investment ready",
} as const
