/** De rollen op het platform. "startup" = startups én studenten. */
export type Role = "startup" | "coach" | "accelerator"

export const ROLE_LABELS: Record<Role, string> = {
  startup: "Startup or student",
  coach: "Coach",
  accelerator: "Accelerator programme",
}

/** Alleen eigen paden toestaan als doorstuur-adres na inloggen (geen externe sites). */
export const safeNext = (next?: string) => (next && next.startsWith("/") && !next.startsWith("//") ? next : undefined)

/** Startpagina per rol. */
export const homeOf = (role: Role) => (role === "coach" ? "/coach" : role === "accelerator" ? "/accelerators" : "/space")
