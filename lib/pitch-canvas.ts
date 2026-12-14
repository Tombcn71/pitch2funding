/**
 * De vragen volgen The Pitch Canvas van Best 3 Minutes (David Beckett), in de volgorde van het canvas.
 * `hint` zijn de hulpvragen uit het canvas. Je beantwoordt ze gewoon hardop; de AI maakt er het verhaal van.
 */
export const canvasFields = [
  {
    key: "oneliner",
    label: "In one sentence",
    placeholder: "How do you and your product change the world?",
    hint: "Say, in one memorable sentence, how you help make your customers' lives better.",
  },
  {
    key: "problem",
    label: "Pain (+ Gain)",
    placeholder: "What problem are you solving for your customers?",
    hint: "What are the consequences for them? Make it a human problem everyone recognises. How many people need this solved? Do they pay to solve it?",
  },
  {
    key: "solution",
    label: "Product",
    placeholder: "How does it work, as simply as possible?",
    hint: "What does your product do for customers? What can they do now that they couldn't before? Have you tested it with customers?",
  },
  {
    key: "demo",
    label: "Product demo",
    optional: true,
    placeholder: "How can you show it working?",
    hint: "A live demo, a short video of the app, a physical product, or a real customer using it. Optional.",
  },
  {
    key: "uniqueness",
    label: "What makes it unique",
    placeholder: "What makes your solution different from the alternatives?",
    hint: "Technology, relationships, collaborations. What is new? Show that you know your competition.",
  },
  {
    key: "traction",
    label: "Traction",
    placeholder: "What successes have you had so far?",
    hint: "Pilot customers, big brands, growth in users or downloads, customer quotes, media, competitions won. Use facts and numbers.",
  },
  {
    key: "business",
    label: "Business model",
    placeholder: "How do you make money?",
    hint: "What are the growth opportunities? How can you scale beyond where you are now: new industries, new countries?",
  },
  {
    key: "ask",
    label: "Investment",
    placeholder: "How much are you looking for, and what will you do with it?",
    hint: "Have you invested your own money or raised money so far? Which next steps and milestones will it pay for? What kind of investors do you want?",
  },
  {
    key: "team",
    label: "Team",
    placeholder: "Who is on your team, and why can they do this?",
    hint: "Experience, skills, brands you worked for, achievements. What brings you together? What is special about your team?",
  },
  {
    key: "cta",
    label: "Call to action",
    placeholder: "What next step do you want from your audience?",
    hint: "End your pitch with one clear call to action and a final sentence people remember.",
  },
  {
    key: "why",
    label: "Why you?",
    optional: true,
    placeholder: "Why does this matter to you personally?",
    hint: "Why should the audience trust that you are committed to what you promise, whatever happens? This can appear anywhere in your pitch. Optional.",
  },
] as const satisfies readonly { key: string; label: string; placeholder: string; hint: string; optional?: boolean }[]

/** Lengte van de pitch in minuten. 3 minuten is de standaard van de methode. */
export const PITCH_LENGTHS = [1, 2, 3] as const
export type PitchLength = (typeof PITCH_LENGTHS)[number]
export const DEFAULT_LENGTH: PitchLength = 3

/** Vragen die ingevuld moeten zijn om de pitch te schrijven. */
export const requiredFields = canvasFields.filter((f) => !("optional" in f && f.optional))
export const REQUIRED_COUNT = requiredFields.length
export const QUESTION_COUNT = canvasFields.filter((f) => f.key !== "why").length // de canvas-vakken; "Why you?" is een extra

export type CanvasKey = (typeof canvasFields)[number]["key"]
export type PitchCanvas = Record<CanvasKey, string>

export const emptyCanvas = Object.fromEntries(canvasFields.map((f) => [f.key, ""])) as PitchCanvas

/** Zorgt dat onbekende input altijd een geldig canvas oplevert. */
export function toCanvas(input: unknown): PitchCanvas {
  const src = { ...(input && typeof input === "object" ? input : {}) } as Record<string, unknown>
  // Oudere pitches hadden een apart vak "market"; dat hoort nu bij de pijn
  if (typeof src.market === "string" && src.market.trim() && typeof src.problem === "string" && !src.problem.includes(src.market.trim())) src.problem = `${src.problem}\n${src.market}`
  return Object.fromEntries(
    canvasFields.map((f) => [f.key, typeof src[f.key] === "string" ? (src[f.key] as string).slice(0, 4000) : ""]),
  ) as PitchCanvas
}

export const statusLabels = {
  draft: "Draft",
  in_review: "In review",
  feedback: "Feedback received",
  investment_ready: "Ready to apply",
} as const
