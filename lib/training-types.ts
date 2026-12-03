/** Trainingen + prijzen — gedeeld door server- en clientcode. */
export const TRAINING_TYPES = {
  coaching: { title: "1-on-1 coaching · 1 hour", text: "Personal session on content, delivery and stage presence", price: "€190" },
  review: { title: "Pitch review", text: "Written feedback on every part of your pitch", price: "€149" },
  workshop: { title: "Group programme · 4 hours", text: "Pitch training for a group: your team, a class or a group of founders", price: "€590" },
} as const
export type TrainingType = keyof typeof TRAINING_TYPES

export const SLOTS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening (CET)" } as const
export type Slot = keyof typeof SLOTS
