"use server"

/**
 * Alle lees- en schrijfacties op de database. Elke actie controleert zelf wie het mag:
 * - startup: eigen pitches, profiel en trainingsaanvragen
 * - coach: alle startups bekijken, feedback geven, status zetten, trainingen bevestigen
 * - accelerator (goedgekeurd): startups bekijken en uitnodigen
 */
import { DEMO_OWNER, ensureDb, sql } from "./db"
import { getAccount } from "./roles"
import { keysOfSchool, teamKey, teamName } from "./scope"
import type { Feedback, Invite, Pitch, PitchStatus, Profile, TrainingRequest, UserState, Version } from "./types"

type Row = { id: string; owner_id: string; data: Omit<Pitch, "mine"> }

const now = () => new Date().toISOString()
const uid = () => Math.random().toString(36).slice(2, 10)

async function ctx() {
  await ensureDb()
  const account = await getAccount()
  const userId = account?.user.id ?? null
  return {
    userId,
    /** Sleutel van de startup (team) waar pitches en profiel op staan. */
    key: userId ? await teamKey(userId) : null,
    schoolId: account?.schoolId ?? null,
    role: account?.approved ? account.role : null,
    name: account?.user.fullName ?? account?.user.firstName ?? "",
    photo: account?.user.imageUrl ?? "",
  }
}

async function requireUser() {
  const c = await ctx()
  if (!c.userId) throw new Error("Not signed in")
  return c as typeof c & { userId: string; key: string }
}

/** Openbare pagina pas tonen als er iets te zien is. */
const hasContent = (p: Omit<Pitch, "mine">) => !!p.videoUrl || (!!p.canvas.problem && !!p.canvas.solution)

/** Openbare versie: video, team en de pitch in het kort; geen cijfers, script, feedback of uitnodigingen. */
const publicView = (p: Omit<Pitch, "mine">): Pitch => ({
  ...p,
  mine: false,
  canvas: { ...p.canvas, traction: "", business: "", ask: "", team: "" },
  versions: [],
  feedback: [],
  invites: [],
})

async function schoolOf(key: string): Promise<string | undefined> {
  const [row] = (await sql`
    SELECT o.name FROM members m
    JOIN orgs o ON o.owner_id = m.org_id
    LEFT JOIN team_members t ON t.user_id = m.user_id
    WHERE COALESCE(t.team_id, m.user_id) = ${key} AND o.slug IS NOT NULL LIMIT 1`) as { name: string }[]
  return row?.name
}

/* ---------------- Pitches ---------------- */

export async function fetchPitches(): Promise<Pitch[]> {
  const c = await ctx()
  const rows = (await sql`SELECT id, owner_id, data FROM pitches ORDER BY created_at DESC`) as Row[]

  if (c.role === "coach") return rows.map((r) => ({ ...r.data, mine: false }))
  if (c.role === "accelerator") {
    // School: alleen eigen studenten. Accelerator: alle ingestuurde startups.
    const keys = c.schoolId ? await keysOfSchool(c.schoolId) : null
    return rows.filter((r) => r.data.status !== "draft" && (!keys || keys.has(r.owner_id))).map((r) => ({ ...r.data, mine: false, feedback: [] }))
  }

  // Startup of niet ingelogd: eigen pitches volledig, van anderen alleen het openbare profiel (één per startup)
  const out: Pitch[] = []
  const listed = new Set<string>()
  for (const r of [...rows].reverse()) {
    if (c.key && r.owner_id === c.key) out.push({ ...r.data, mine: true })
    else if (r.data.public && hasContent(r.data)) {
      // Eén openbare vermelding per startup (de voorbeeldstartups hebben allemaal dezelfde eigenaar)
      const key = r.owner_id === DEMO_OWNER ? r.id : r.owner_id
      if (listed.has(key)) continue
      listed.add(key)
      out.push({ ...publicView(r.data), school: await schoolOf(r.owner_id) })
    }
  }
  return out.reverse()
}

async function loadPitch(id: string) {
  const [row] = (await sql`SELECT id, owner_id, data FROM pitches WHERE id = ${id}`) as Row[]
  if (!row) throw new Error("Pitch not found")
  return row
}

async function writePitch(id: string, data: Omit<Pitch, "mine">) {
  await sql`UPDATE pitches SET data = ${JSON.stringify(data)} WHERE id = ${id}`
}

/** Pitch van de ingelogde startup aanpassen. */
async function changeOwn(id: string, fn: (p: Omit<Pitch, "mine">) => Partial<Pitch>, touch = true) {
  const c = await requireUser()
  const row = await loadPitch(id)
  if (row.owner_id !== c.key) throw new Error("Not your pitch")
  await writePitch(id, { ...row.data, ...fn(row.data), ...(touch ? { updatedAt: now() } : {}) })
}

async function requireRole(role: "coach" | "accelerator") {
  const c = await requireUser()
  if (c.role !== role) throw new Error(`Only for ${role}`)
  return c
}

export async function createPitch(input: Pick<Pitch, "id" | "canvas" | "title"> & { script?: string }): Promise<Pitch> {
  const c = await requireUser()
  if (c.role && c.role !== "startup") throw new Error("Only startups can create pitches")
  const profile = await getProfileFor(c.key, c.name, c.photo)
  const data: Omit<Pitch, "mine"> = {
    id: input.id,
    company: profile.company || "My startup",
    founder: profile.team[0]?.name || c.name || "Founder",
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

export async function respondToInvite(id: string, inviteId: string, response: "accepted" | "declined") {
  await changeOwn(
    id,
    (p) => ({ invites: (p.invites ?? []).map((i) => (i.id === inviteId ? { ...i, response, respondedAt: now() } : i)) }),
    false,
  )
}

export async function deletePitch(id: string) {
  const c = await requireUser()
  await sql`DELETE FROM pitches WHERE id = ${id} AND owner_id = ${c.key}`
}

export async function setStatus(id: string, status: PitchStatus) {
  await requireRole("coach")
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
  await requireRole("coach")
  const row = await loadPitch(id)
  await writePitch(id, { ...row.data, feedback: [...row.data.feedback, { ...feedback, createdAt: now() }], updatedAt: now() })
}

export async function deleteFeedback(id: string, feedbackId: string) {
  await requireRole("coach")
  const row = await loadPitch(id)
  await writePitch(id, { ...row.data, feedback: row.data.feedback.filter((f) => f.id !== feedbackId) })
}

export async function invite(id: string, inv: Invite) {
  const c = await requireRole("accelerator")
  const row = await loadPitch(id)
  if (c.schoolId && !(await keysOfSchool(c.schoolId)).has(row.owner_id)) throw new Error("Not one of your students")
  const [org] = (await sql`SELECT name FROM orgs WHERE owner_id = ${c.schoolId ?? c.userId}`) as { name: string }[]
  if (row.data.status === "draft") throw new Error("Not listed")
  await writePitch(id, { ...row.data, invites: [...(row.data.invites ?? []), { ...inv, programme: org?.name ?? inv.programme, at: now() }] })
}

/** Upvote; iedereen mag (1x per browser wordt in de browser bijgehouden). */
export async function applaud(id: string) {
  await ensureDb()
  await sql`UPDATE pitches SET data = jsonb_set(data, '{applause}', to_jsonb(COALESCE((data->>'applause')::int, 0) + 1)) WHERE id = ${id} AND (data->>'public')::boolean IS TRUE`
}

/* ---------------- Profiel ---------------- */

const emptyProfile = (name = "", photo = ""): Profile => ({
  company: "",
  tagline: "",
  description: "",
  logo: "",
  city: "",
  country: "Spain",
  sector: "",
  founded: "",
  public: true,
  team: name ? [{ name, role: "Founder", photo }] : [],
})

async function getProfileFor(userId: string, name: string, photo: string): Promise<Profile> {
  const [row] = (await sql`SELECT data FROM profiles WHERE user_id = ${userId}`) as { data: Profile }[]
  return row ? { ...emptyProfile(), ...row.data } : { ...emptyProfile(name, photo), company: await teamName() }
}

export async function fetchProfile(): Promise<Profile> {
  const c = await ctx()
  return c.key ? getProfileFor(c.key, c.name, c.photo) : emptyProfile()
}

export async function saveProfile(profile: Profile) {
  const c = await requireUser()
  await sql`INSERT INTO profiles (user_id, data) VALUES (${c.key}, ${JSON.stringify(profile)})
    ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data`
  // Bedrijfsgegevens ook op de pitches zetten (zo zien coach, accelerators en de homepage ze)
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

/* ---------------- Trainingen ---------------- */

export async function fetchTrainings(): Promise<TrainingRequest[]> {
  const c = await ctx()
  if (!c.userId) return []
  const rows = (
    c.role === "coach"
      ? await sql`SELECT owner_id, data FROM trainings ORDER BY created_at DESC`
      : await sql`SELECT owner_id, data FROM trainings WHERE owner_id = ${c.key} ORDER BY created_at DESC`
  ) as { owner_id: string; data: TrainingRequest }[]
  return rows.map((r) => ({ ...r.data, mine: r.owner_id === c.key }))
}

export async function requestTraining(t: TrainingRequest) {
  const c = await requireUser()
  const profile = await getProfileFor(c.key, c.name, c.photo)
  const data = { ...t, mine: undefined, company: profile.company || t.company, status: "requested", createdAt: now() }
  await sql`INSERT INTO trainings (id, owner_id, data) VALUES (${t.id}, ${c.key}, ${JSON.stringify(data)})`
}

export async function confirmTraining(id: string) {
  await requireRole("coach")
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

