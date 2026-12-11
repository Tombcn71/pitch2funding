"use server"

/** Scholen (en accelerators met eigen leden). Scholen worden door ons aangemaakt in /admin. */
import { ensureDb, sql } from "./db"
import { getAccount } from "./roles"

export type Member = {
  userId: string
  name: string
  email: string
  company: string
  status: string | null // status van de nieuwste pitch
  pitchId: string | null // alleen als de school hem mag openen (geen concept)
  hasVideo: boolean
}
export type MyOrg = {
  name: string
  slug: string | null // alleen scholen hebben een eigen link
  maxSeats: number | null
  used: number
  contactName: string
  contactPhoto: string
  members: Member[]
}
export type School = { id: string; name: string; slug: string; maxSeats: number; used: number; contactEmail: string }

/** Adressen die al een pagina zijn en dus geen schoolnaam kunnen worden. */
const RESERVED = ["accelerators", "admin", "agenda", "coach", "coaching", "contact", "onboarding", "pitch", "sign-in", "sign-up", "space", "startups"]

/** Studenten van een school: wie via de link kwam, plus hun teamgenoten. */
async function seatsUsed(orgId: string): Promise<number> {
  const [row] = (await sql`
    SELECT count(DISTINCT u)::int AS n FROM (
      SELECT user_id AS u FROM members WHERE org_id = ${orgId}
      UNION
      SELECT t2.user_id FROM members m
        JOIN team_members t ON t.user_id = m.user_id
        JOIN team_members t2 ON t2.team_id = t.team_id
      WHERE m.org_id = ${orgId}
    ) x`) as { n: number }[]
  return row.n
}

type OrgRow = { owner_id: string; name: string; slug: string | null; max_seats: number | null }

/** De school van deze contactpersoon, anders de eigen organisatie van de accelerator. */
export async function fetchMyOrg(): Promise<MyOrg> {
  await ensureDb()
  const account = await getAccount()
  if (!account || account.role !== "accelerator" || !account.approved) throw new Error("Only for organisations")
  const { user } = account
  let org: OrgRow | undefined
  if (account.schoolId) {
    ;[org] = (await sql`SELECT owner_id, name, slug, max_seats FROM orgs WHERE owner_id = ${account.schoolId}`) as OrgRow[]
  }
  org ??= { owner_id: user.id, name: user.fullName ?? "My organisation", slug: null, max_seats: null }
  const rows = (await sql`
    SELECT m.user_id, m.name, m.email, p.id AS pitch_id, p.data->>'company' AS company, p.data->>'status' AS status,
      (p.data->>'videoUrl') IS NOT NULL AS has_video
    FROM members m
    LEFT JOIN team_members t ON t.user_id = m.user_id
    LEFT JOIN LATERAL (SELECT id, data FROM pitches WHERE owner_id = COALESCE(t.team_id, m.user_id) ORDER BY created_at DESC LIMIT 1) p ON true
    WHERE m.org_id = ${org.owner_id}
    ORDER BY m.joined_at DESC`) as Record<string, string | boolean | null>[]
  return {
    name: org.name,
    slug: org.slug,
    maxSeats: org.max_seats,
    used: await seatsUsed(org.owner_id),
    contactName: user.fullName ?? user.firstName ?? "",
    contactPhoto: user.imageUrl,
    members: rows.map((r) => ({
      userId: String(r.user_id),
      name: String(r.name),
      email: String(r.email),
      company: String(r.company ?? ""),
      status: (r.status as string | null) ?? null,
      pitchId: r.status && r.status !== "draft" ? String(r.pitch_id) : null,
      hasVideo: r.has_video === true,
    })),
  }
}

/** Openbare gegevens achter pitch2funding.com/<school>. */
export async function schoolBySlug(slug: string): Promise<{ id: string; name: string; full: boolean } | null> {
  await ensureDb()
  const [row] = (await sql`SELECT owner_id, name, max_seats FROM orgs WHERE slug = ${slug}`) as OrgRow[]
  if (!row) return null
  return { id: row.owner_id, name: row.name, full: (await seatsUsed(row.owner_id)) >= (row.max_seats ?? 0) }
}

export async function joinSchool(slug: string) {
  const school = await schoolBySlug(slug)
  const account = await getAccount()
  if (!account) throw new Error("Not signed in")
  if (account.role && account.role !== "startup") throw new Error("Only students can join")
  if (!school) throw new Error("Unknown school")
  const { user } = account
  const [already] = await sql`SELECT 1 FROM members WHERE org_id = ${school.id} AND user_id = ${user.id}`
  if (already) return
  if (school.full) throw new Error("This programme is full")
  const email = user.primaryEmailAddress?.emailAddress ?? ""
  await sql`INSERT INTO members (org_id, user_id, name, email) VALUES (${school.id}, ${user.id}, ${user.fullName ?? email}, ${email})
    ON CONFLICT (org_id, user_id) DO NOTHING`
}

/* ---------------- Beheer (alleen wij) ---------------- */

async function requireAdmin() {
  await ensureDb()
  const account = await getAccount()
  if (!account?.isAdmin) throw new Error("Only for admins")
}

export async function listSchools(): Promise<School[]> {
  await requireAdmin()
  const rows = (await sql`SELECT owner_id, name, slug, max_seats, contact_email FROM orgs WHERE slug IS NOT NULL ORDER BY name`) as Record<string, string>[]
  return Promise.all(
    rows.map(async (r) => ({
      id: r.owner_id,
      name: r.name,
      slug: r.slug,
      maxSeats: Number(r.max_seats),
      contactEmail: r.contact_email,
      used: await seatsUsed(r.owner_id),
    })),
  )
}

/** School toevoegen of (zelfde adres) bijwerken. */
export async function saveSchool(input: { name: string; slug: string; maxSeats: number; contactEmail: string }): Promise<string | null> {
  await requireAdmin()
  const name = input.name.trim().slice(0, 80)
  const slug = input.slug.trim().toLowerCase()
  const email = input.contactEmail.trim().toLowerCase()
  const seats = Math.floor(input.maxSeats)
  if (!name || !/^[a-z0-9-]{2,40}$/.test(slug)) return "Use a name and an address with letters, numbers or dashes."
  if (RESERVED.includes(slug)) return "That address is already a page."
  if (!/^\S+@\S+\.\S+$/.test(email) || !(seats > 0)) return "Fill in a contact e-mail and a number of students."
  await sql`INSERT INTO orgs (owner_id, name, code, slug, max_seats, contact_email)
    VALUES (${"school_" + slug}, ${name}, ${"school_" + slug}, ${slug}, ${seats}, ${email})
    ON CONFLICT (owner_id) DO UPDATE SET name = EXCLUDED.name, max_seats = EXCLUDED.max_seats, contact_email = EXCLUDED.contact_email`
  return null
}
