/** Trainingen + prijzen — gedeeld door server- en clientcode. */
export const TRAINING_TYPES = {
  coaching: { title: "1-on-1 coaching", text: "60 min on content, delivery and stage presence", price: "€190" },
  review: { title: "Pitch review", text: "Written feedback on every part of your pitch", price: "€149" },
  workshop: { title: "Team workshop", text: "Half-day pitch training for your whole team", price: "On request" },
} as const
export type TrainingType = keyof typeof TRAINING_TYPES

export const SLOTS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening (CET)" } as const
export type Slot = keyof typeof SLOTS
