import "server-only"

import { neon } from "@neondatabase/serverless"
import { seedPitches, seedTrainings } from "./demo-data"

/** Neon Postgres. Alle tabellen bewaren hun inhoud als JSON (`data`), plus de eigenaar (Clerk user id). */
export const sql = neon(process.env.DATABASE_URL!)

/** Eigenaar van de voorbeeldstartups. */
export const DEMO_OWNER = "demo"

let ready: Promise<void> | null = null

/** Tabellen aanmaken en voorbeelddata vullen, één keer per serverproces. */
export function ensureDb() {
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS pitches (
      id text PRIMARY KEY,
      owner_id text NOT NULL,
      data jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`
    await sql`CREATE INDEX IF NOT EXISTS pitches_owner ON pitches (owner_id)`
    await sql`CREATE TABLE IF NOT EXISTS profiles (user_id text PRIMARY KEY, data jsonb NOT NULL)`
    await sql`CREATE TABLE IF NOT EXISTS trainings (
      id text PRIMARY KEY,
      owner_id text NOT NULL,
      data jsonb NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`
    await sql`CREATE TABLE IF NOT EXISTS orgs (owner_id text PRIMARY KEY, name text NOT NULL, code text NOT NULL UNIQUE)`
    await sql`CREATE TABLE IF NOT EXISTS members (
      org_id text NOT NULL,
      user_id text NOT NULL,
      name text NOT NULL,
      email text NOT NULL,
      joined_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (org_id, user_id)
    )`
    await sql`CREATE TABLE IF NOT EXISTS team_members (
      user_id text PRIMARY KEY,
      team_id text NOT NULL,
      name text NOT NULL,
      email text NOT NULL,
      joined_at timestamptz NOT NULL DEFAULT now()
    )`
    await sql`ALTER TABLE orgs ADD COLUMN IF NOT EXISTS slug text`
    await sql`ALTER TABLE orgs ADD COLUMN IF NOT EXISTS max_seats int`
    await sql`ALTER TABLE orgs ADD COLUMN IF NOT EXISTS contact_email text`
    await sql`CREATE UNIQUE INDEX IF NOT EXISTS orgs_slug ON orgs (slug)`
    await sql`CREATE TABLE IF NOT EXISTS user_state (user_id text PRIMARY KEY, data jsonb NOT NULL)`

    const [{ n }] = (await sql`SELECT count(*)::int AS n FROM pitches WHERE owner_id = ${DEMO_OWNER}`) as { n: number }[]
    if (n === 0) {
      for (const { mine: _mine, ...p } of seedPitches()) {
        void _mine
        await sql`INSERT INTO pitches (id, owner_id, data) VALUES (${p.id}, ${DEMO_OWNER}, ${JSON.stringify(p)}) ON CONFLICT DO NOTHING`
      }
      for (const { mine: _mine, ...t } of seedTrainings()) {
        void _mine
        await sql`INSERT INTO trainings (id, owner_id, data) VALUES (${t.id}, ${DEMO_OWNER}, ${JSON.stringify(t)}) ON CONFLICT DO NOTHING`
      }
    }
  })().catch((e) => {
    ready = null // volgende keer opnieuw proberen
    throw e
  })
  return ready
}
