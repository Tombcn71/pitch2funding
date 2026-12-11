import "server-only"

import { redirect, unstable_rethrow } from "next/navigation"
import { currentUser } from "@clerk/nextjs/server"
import { homeOf, type Role } from "./role-types"
import { ensureDb, sql } from "./db"

/**
 * Rol van de ingelogde gebruiker, opgeslagen in Clerk (publicMetadata.role).
 * Coach: via COACH_EMAILS in .env.local (kun je niet zelf kiezen).
 * Accelerator: moet goedgekeurd zijn (publicMetadata.approved = true in het Clerk-dashboard).
 */
export async function getAccount() {
  // Voor bestanden als /favicon.ico draait de middleware niet: dan is er niemand ingelogd
  const user = await currentUser().catch((e) => {
    unstable_rethrow(e)
    return null
  })
  if (!user) return null
  const coachEmails = (process.env.COACH_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  const isCoach = user.emailAddresses.some((e) => coachEmails.includes(e.emailAddress.toLowerCase()))
  const meta = user.publicMetadata as { role?: Role; approved?: boolean }
  const emails = user.emailAddresses.filter((e) => e.verification?.status === "verified").map((e) => e.emailAddress.toLowerCase())
  await ensureDb()
  const [school] = (await sql`SELECT owner_id FROM orgs WHERE contact_email = ANY(${emails}) LIMIT 1`) as { owner_id: string }[]
  const adminEmails = (process.env.ADMIN_EMAILS || process.env.COACH_EMAILS || "").split(",").map((e) => e.trim().toLowerCase())
  const isAdmin = emails.some((e) => adminEmails.includes(e))
  const role: Role | null = isCoach ? "coach" : school ? "accelerator" : (meta.role ?? null)
  const approved = role !== "accelerator" || !!school || meta.approved === true
  return { user, role, approved, isAdmin, schoolId: school?.owner_id ?? null }
}

/** Gebruik in een layout: alleen deze rol mag verder, anders doorsturen. */
export async function requireRole(role: Role) {
  const account = await getAccount()
  if (!account) redirect("/sign-in")
  if (!account.role) redirect("/onboarding")
  if (account.role !== role) redirect(homeOf(account.role))
  if (!account.approved) redirect("/onboarding/pending")
  return account
}
