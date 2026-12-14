import "server-only"

import { cookies } from "next/headers"
import { sql } from "./db"

export const UID_COOKIE = "p2f_uid"
export const COACH_COOKIE = "p2f_coach"

/** Anoniem id van deze browser (zonder inloggen). Wordt door de middleware gezet. */
export async function getUid(): Promise<string | null> {
  return (await cookies()).get(UID_COOKIE)?.value ?? null
}

/**
 * Coach: zonder `COACH_CODE` in de instellingen mag iedereen de coach-ingang gebruiken.
 * Met een code moet die eerst op de coach-pagina worden ingevuld.
 */
export async function isCoach(): Promise<boolean> {
  const code = process.env.COACH_CODE
  if (!code) return true
  return (await cookies()).get(COACH_COOKIE)?.value === code
}

export const coachNeedsCode = () => !!process.env.COACH_CODE

/** Sleutel van de startup: het team waar je bij zit, anders je eigen id. Pitches en profiel staan hierop. */
export async function teamKey(uid: string): Promise<string> {
  const [row] = (await sql`SELECT team_id FROM team_members WHERE user_id = ${uid}`) as { team_id: string }[]
  return row?.team_id ?? uid
}
