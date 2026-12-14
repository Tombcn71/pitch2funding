import type { ReactNode } from "react"
import { coachAccess } from "@/lib/data"
import { CoachGate } from "./coach-gate"

/** Ingang voor de coach: zonder instelling direct open, met een code eerst invullen. */
export default async function Layout({ children }: { children: ReactNode }) {
  const { allowed } = await coachAccess()
  return allowed ? children : <CoachGate />
}
