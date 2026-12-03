import "server-only"

import { redirect } from "next/navigation"
import { currentUser } from "@clerk/nextjs/server"
import { homeOf, type Role } from "./role-types"

/**
 * Rol van de ingelogde gebruiker, opgeslagen in Clerk (publicMetadata.role).
 * Coach: via COACH_EMAILS in .env.local (kun je niet zelf kiezen).
 * Accelerator: moet goedgekeurd zijn (publicMetadata.approved = true in het Clerk-dashboard).
 */
export async function getAccount() {
  const user = await currentUser()
  if (!user) return null
  const coachEmails = (process.env.COACH_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  const isCoach = user.emailAddresses.some((e) => coachEmails.includes(e.emailAddress.toLowerCase()))
  const meta = user.publicMetadata as { role?: Role; approved?: boolean }
  const role: Role | null = isCoach ? "coach" : (meta.role ?? null)
  return { user, role, approved: role !== "accelerator" || meta.approved === true }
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
