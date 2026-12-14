"use server"

/**
 * Alle lees- en schrijfacties op de database. Zonder inloggen:
 * - elke browser heeft een anoniem id (cookie); pitches, profiel en trainingen horen bij zijn startup (team)
 * - de coach-ingang kan alles bekijken en beoordelen (eventueel met een code, zie lib/identity.ts)
 */
import { cookies } from "next/headers"
import { DEMO_OWNER, ensureDb, sql } from "./db"
import { COACH_COOKIE, coachNeedsCode, getUid, isCoach, teamKey } from "./identity"
import { coach as coachInfo } from "./coach"
import { toCanvas } from "./pitch-canvas"
import type { Feedback, Pitch, PitchStatus, Profile, TrainingRequest, UserState, Version } from "./types"

type Row = { id: string; owner_id: string; data: Omit<Pitch, "mine"> }

const now = () => new Date().toISOString()
/** Oudere pitches hebben niet alle nieuwe vakken: aanvullen. */
const norm = (p: Omit<Pitch, "mine">): Omit<Pitch, "mine"> => ({ ...p, canvas: toCanvas(p.canvas) })
const uid = () => Math.random().toString(36).slice(2, 10)

async function ctx() {
  await ensureDb()
  const userId = await getUid()
  return { userId, key: userId ? await teamKey(userId) : null }
}

async function requireUser() {
  const c = await ctx()
  if (!c.userId || !c.key) throw new Error("No browser id yet. Reload the page.")
  return c as { userId: string; key: string }
}

async function requireCoach() {
  await ensureDb()
  if (!(await isCoach())) throw new Error("Coach code needed")
}

/** Openbare pagina pas tonen als er iets te zien is. */
const hasContent = (p: Omit<Pitch, "mine">) => !!p.videoUrl || (!!p.canvas.problem && !!p.canvas.solution)

/** Openbare versie: video, team en de pitch in het kort; geen cijfers, script of feedback. */
const publicView = (p: Omit<Pitch, "mine">): Pitch => ({
  ...p,
  mine: false,
  canvas: { ...p.canvas, traction: "", business: "", ask: "", team: "" },
  versions: [],
  feedback: [],
  invites: [],
})

/* ---------------- Coach-ingang ---------------- */

/** Heeft de coach een code nodig, en heeft deze browser die al ingevuld? */
export async function coachAccess(): Promise<{ needsCode: boolean; allowed: boolean }> {
  return { needsCode: coachNeedsCode(), allowed: await isCoach() }
}

export async function enterCoach(code: string): Promise<boolean> {
  if (!process.env.COACH_CODE || code !== process.env.COACH_CODE) return false
  ;(await cookies()).set(COACH_COOKIE, code, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 90, path: "/" })
  return true
}

/* ---------------- Pitches ---------------- */

/** Eigen pitches volledig, van anderen alleen het openbare profiel (één per startup). */
export async function fetchPitches(): Promise<Pitch[]> {
  const c = await ctx()
  const rows = (await sql`SELECT id, owner_id, data FROM pitches ORDER BY created_at DESC`) as Row[]
  const out: Pitch[] = []
  const listed = new Set<string>()
  for (const r of [...rows].reverse()) {
    if (c.key && r.owner_id === c.key) out.push({ ...norm(r.data), mine: true })
    else if (r.data.public && hasContent(r.data)) {
      const key = r.owner_id === DEMO_OWNER ? r.id : r.owner_id // de voorbeeldstartups hebben dezelfde eigenaar
      if (listed.has(key)) continue
      listed.add(key)
      out.push(publicView(norm(r.data)))
    }
  }
  return out.reverse()
}

/** Alle pitches, voor de coach. */
export async function fetchAllPitches(): Promise<Pitch[]> {
  await requireCoach()
  const rows = (await sql`SELECT id, owner_id, data FROM pitches ORDER BY created_at DESC`) as Row[]
  return rows.map((r) => ({ ...norm(r.data), mine: false }))
}

async function loadPitch(id: string) {
  const [row] = (await sql`SELECT id, owner_id, data FROM pitches WHERE id = ${id}`) as Row[]
  if (!row) throw new Error("Pitch not found")
  return row
}

async function writePitch(id: string, data: Omit<Pitch, "mine">) {
  await sql`UPDATE pitches SET data = ${JSON.stringify(data)} WHERE id = ${id}`
}

/** Pitch van de eigen startup aanpassen. */
async function changeOwn(id: string, fn: (p: Omit<Pitch, "mine">) => Partial<Pitch>, touch = true) {
  const c = await requireUser()
  const row = await loadPitch(id)
  if (row.owner_id !== c.key) throw new Error("Not your pitch")
  await writePitch(id, { ...row.data, ...fn(row.data), ...(touch ? { updatedAt: now() } : {}) })
}

export async function createPitch(input: Pick<Pitch, "id" | "canvas" | "title"> & { script?: string }): Promise<Pitch> {
  const c = await requireUser()
  const profile = await getProfileFor(c.key)
  const data: Omit<Pitch, "mine"> = {
    id: input.id,
    company: profile.company || "My startup",
    founder: profile.team[0]?.name || "Founder",
    country: profile.country || "Spain",
    city: profile.city || undefined,
    sector: profile.sector || "Other",
    tagline: profile.tagline || undefined,
    logo: profile.logo || undefined,
    team: profile.team,
    public: profile.public,
    title: input.title || "Untitled pitch",
    canvas: input.canvas,
    status: "draft",
    pitchDate: null,
    versions: input.script ? [{ id: uid(), script: input.script, source: "ai", createdAt: now() }] : [],
    feedback: [],
    createdAt: now(),
    updatedAt: now(),
  }
  await sql`INSERT INTO pitches (id, owner_id, data) VALUES (${data.id}, ${c.key}, ${JSON.stringify(data)})`
  return { ...data, mine: true }
}

export async function updatePitch(id: string, patch: Partial<Pick<Pitch, "title" | "canvas" | "pitchDate" | "videoUrl">>) {
  const allowed: Partial<Pitch> = {}
  if ("title" in patch) allowed.title = String(patch.title ?? "").slice(0, 200)
  if ("canvas" in patch && patch.canvas) allowed.canvas = patch.canvas
  if ("pitchDate" in patch) allowed.pitchDate = patch.pitchDate ?? null
  if ("videoUrl" in patch) {
    const url = (patch.videoUrl ?? "").trim()
    if (url && !/^https:\/\//i.test(url)) throw new Error("Video link must start with https://")
    allowed.videoUrl = url || undefined
  }
  // Canvas per vak samenvoegen, zodat teamleden elkaars vakken niet overschrijven
  await changeOwn(id, (p) => (allowed.canvas ? { ...allowed, canvas: { ...p.canvas, ...allowed.canvas } } : allowed))
}

export async function addVersion(id: string, version: Version) {
  await changeOwn(id, (p) => ({ versions: [{ ...version, createdAt: now() }, ...p.versions] }))
}

export async function requestReview(id: string) {
  await changeOwn(id, () => ({ status: "in_review" }))
}

export async function deletePitch(id: string) {
  const c = await requireUser()
  await sql`DELETE FROM pitches WHERE id = ${id} AND owner_id = ${c.key}`
}

export async function setStatus(id: string, status: PitchStatus) {
  await requireCoach()
  const row = await loadPitch(id)
  const p = row.data
  await writePitch(id, {
    ...p,
    status,
    readyAt: status === "investment_ready" ? (p.status === "investment_ready" ? p.readyAt : now()) : p.readyAt,
    updatedAt: now(),
  })
}

export async function addFeedback(id: string, feedback: Feedback) {
  await requireCoach()
  const row = await loadPitch(id)
  await writePitch(id, {
    ...row.data,
    feedback: [...row.data.feedback, { ...feedback, author: coachInfo.name, createdAt: now() }],
    updatedAt: now(),
  })
}

export async function deleteFeedback(id: string, feedbackId: string) {
  await requireCoach()
  const row = await loadPitch(id)
  await writePitch(id, { ...row.data, feedback: row.data.feedback.filter((f) => f.id !== feedbackId) })
}

/** Upvote; iedereen mag (1x per browser wordt in de browser bijgehouden). */
export async function applaud(id: string) {
  await ensureDb()
  await sql`UPDATE pitches SET data = jsonb_set(data, '{applause}', to_jsonb(COALESCE((data->>'applause')::int, 0) + 1)) WHERE id = ${id} AND (data->>'public')::boolean IS TRUE`
}

/* ---------------- Profiel ---------------- */

const emptyProfile = (): Profile => ({
  company: "",
  tagline: "",
  description: "",
  logo: "",
  city: "",
  country: "Spain",
  sector: "",
  founded: "",
  public: true,
  team: [],
})

async function getProfileFor(key: string): Promise<Profile> {
  const [row] = (await sql`SELECT data FROM profiles WHERE user_id = ${key}`) as { data: Profile }[]
  return row ? { ...emptyProfile(), ...row.data } : emptyProfile()
}

export async function fetchProfile(): Promise<Profile> {
  const c = await ctx()
  return c.key ? getProfileFor(c.key) : emptyProfile()
}

export async function saveProfile(profile: Profile) {
  const c = await requireUser()
  await sql`INSERT INTO profiles (user_id, data) VALUES (${c.key}, ${JSON.stringify(profile)})
    ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data`
  // Bedrijfsgegevens ook op de pitches zetten (zo zien de coach en de homepage ze)
  const rows = (await sql`SELECT id, owner_id, data FROM pitches WHERE owner_id = ${c.key}`) as Row[]
  for (const r of rows) {
    await writePitch(r.id, {
      ...r.data,
      company: profile.company || r.data.company,
      sector: profile.sector || r.data.sector,
      country: profile.country || r.data.country,
      city: profile.city || undefined,
      tagline: profile.tagline || undefined,
      logo: profile.logo || undefined,
      team: profile.team,
      public: profile.public,
    })
  }
}

/* ---------------- Team ---------------- */

/** Link om teamleden uit te nodigen. */
export async function teamInviteCode(): Promise<string> {
  const c = await requireUser()
  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 12)
  await sql`INSERT INTO teams (team_id, code) VALUES (${c.key}, ${code}) ON CONFLICT (team_id) DO NOTHING`
  const [row] = (await sql`SELECT code FROM teams WHERE team_id = ${c.key}`) as { code: string }[]
  return row.code
}

/** Lid worden van een team via de uitnodigingslink. Eigen pitches en aanvragen gaan mee. */
export async function joinTeam(code: string): Promise<boolean> {
  const c = await requireUser()
  const [team] = (await sql`SELECT team_id FROM teams WHERE code = ${code}`) as { team_id: string }[]
  if (!team) return false
  if (team.team_id === c.key) return true
  await sql`INSERT INTO team_members (user_id, team_id, name, email) VALUES (${c.userId}, ${team.team_id}, '', '')
    ON CONFLICT (user_id) DO UPDATE SET team_id = EXCLUDED.team_id`
  await sql`UPDATE pitches SET owner_id = ${team.team_id} WHERE owner_id = ${c.userId}`
  await sql`UPDATE trainings SET owner_id = ${team.team_id} WHERE owner_id = ${c.userId}`
  return true
}

/* ---------------- Trainingen ---------------- */

export async function fetchTrainings(): Promise<TrainingRequest[]> {
  const c = await ctx()
  if (!c.key) return []
  const rows = (await sql`SELECT owner_id, data FROM trainings WHERE owner_id = ${c.key} ORDER BY created_at DESC`) as { owner_id: string; data: TrainingRequest }[]
  return rows.map((r) => ({ ...r.data, mine: true }))
}

/** Alle aanvragen, voor de coach. */
export async function fetchAllTrainings(): Promise<TrainingRequest[]> {
  await requireCoach()
  const c = await ctx()
  const rows = (await sql`SELECT owner_id, data FROM trainings ORDER BY created_at DESC`) as { owner_id: string; data: TrainingRequest }[]
  return rows.map((r) => ({ ...r.data, mine: r.owner_id === c.key }))
}

export async function requestTraining(t: TrainingRequest) {
  const c = await requireUser()
  const profile = await getProfileFor(c.key)
  const data = { ...t, mine: undefined, company: profile.company || t.company || "My startup", status: "requested", createdAt: now() }
  await sql`INSERT INTO trainings (id, owner_id, data) VALUES (${t.id}, ${c.key}, ${JSON.stringify(data)})`
}

export async function confirmTraining(id: string) {
  await requireCoach()
  await sql`UPDATE trainings SET data = data || ${JSON.stringify({ status: "confirmed", confirmedAt: now() })}::jsonb WHERE id = ${id}`
}

/* ---------------- Persoonlijke instellingen ---------------- */

const defaultState = (): UserState => ({
  inboxSeenAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
  programme: {
    prefs: { sectors: [], regions: ["Spain", "Latin America"], stages: ["Pre-seed", "Seed"], frequency: "instant" },
    seenAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  },
})

export async function fetchUserState(): Promise<UserState> {
  const c = await ctx()
  if (!c.userId) return defaultState()
  const [row] = (await sql`SELECT data FROM user_state WHERE user_id = ${c.userId}`) as { data: UserState }[]
  return { ...defaultState(), ...row?.data }
}

export async function saveUserState(state: UserState) {
  const c = await requireUser()
  await sql`INSERT INTO user_state (user_id, data) VALUES (${c.userId}, ${JSON.stringify(state)})
    ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data`
}
