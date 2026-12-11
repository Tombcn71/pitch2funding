import "server-only"

import { auth, clerkClient } from "@clerk/nextjs/server"
import { DEMO_OWNER, sql } from "./db"

/**
 * Sleutel van de startup van de ingelogde gebruiker: de actieve Clerk-organisatie, anders hijzelf.
 * Pitches, profiel en trainingen staan op deze sleutel, zodat het hele team ze deelt.
 */
export async function teamKey(userId: string): Promise<string> {
  const { orgId } = await auth()
  if (!orgId) return userId
  const [seen] = (await sql`SELECT team_id FROM team_members WHERE user_id = ${userId}`) as { team_id: string }[]
  if (seen?.team_id !== orgId) {
    // Nieuw in dit team: onthouden (voor de school), en eigen eerdere werk meenemen
    const client = await clerkClient()
    const [user, org] = await Promise.all([client.users.getUser(userId), client.organizations.getOrganization({ organizationId: orgId })])
    const email = user.primaryEmailAddress?.emailAddress ?? ""
    await sql`INSERT INTO team_members (user_id, team_id, name, email) VALUES (${userId}, ${orgId}, ${user.fullName ?? email}, ${email})
      ON CONFLICT (user_id) DO UPDATE SET team_id = EXCLUDED.team_id`
    await sql`UPDATE pitches SET owner_id = ${orgId}, data = jsonb_set(data, '{company}', to_jsonb(${org.name}::text)) WHERE owner_id = ${userId}`
    await sql`UPDATE trainings SET owner_id = ${orgId} WHERE owner_id = ${userId}`
  }
  return orgId
}

/** Naam van de actieve startup (Clerk-organisatie). */
export async function teamName(): Promise<string> {
  const { orgId } = await auth()
  if (!orgId) return ""
  return (await (await clerkClient()).organizations.getOrganization({ organizationId: orgId })).name
}

/** Startups (sleutels) van de leden van een school, plus de voorbeeldstartups. */
export async function keysOfSchool(orgId: string): Promise<Set<string>> {
  const rows = (await sql`
    SELECT COALESCE(t.team_id, m.user_id) AS key FROM members m
    LEFT JOIN team_members t ON t.user_id = m.user_id
    WHERE m.org_id = ${orgId}`) as { key: string }[]
  return new Set([DEMO_OWNER, ...rows.map((r) => r.key)])
}
