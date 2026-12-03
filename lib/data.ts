"use server"

/**
 * Alle lees- en schrijfacties op de database. Elke actie controleert zelf wie het mag:
 * - startup: eigen pitches, profiel en trainingsaanvragen
 * - coach: alle startups bekijken, feedback geven, status zetten, trainingen bevestigen
 * - accelerator (goedgekeurd): startups bekijken en uitnodigen
 */
import { DEMO_OWNER, ensureDb, sql } from "./db"
import { getAccount } from "./roles"
import type { Feedback, Invite, Pitch, PitchStatus, Profile, TrainingRequest, UserState, Version } from "./types"

type Row = { id: string; owner_id: string; data: Omit<Pitch, "mine"> }

const now = () => new Date().toISOString()
const uid = () => Math.random().toString(36).slice(2, 10)

async function ctx() {
  await ensureDb()
  const account = await getAccount()
  return {
    userId: account?.user.id ?? null,
    role: account?.approved ? account.role : null,
    name: account?.user.fullName ?? account?.user.firstName ?? "",
    photo: account?.user.imageUrl ?? "",
  }
}

async function requireUser() {
  const c = await ctx()
  if (!c.userId) throw new Error("Not signed in")
  return c as typeof c & { userId: string }
}

/** Openbare versie van een pitch: zonder script, feedback en uitnodigingen. */
const publicView = (p: Omit<Pitch, "mine">): Pitch => ({ ...p, mine: false, versions: [], feedback: [], invites: [], videoUrl: undefined })

/* ---------------- Pitches ---------------- */

export async function fetchPitches(): Promise<Pitch[]> {
  const c = await ctx()
  const rows = (await sql`SELECT id, owner_id, data FROM pitches ORDER BY created_at DESC`) as Row[]

  if (c.role === "coach") return rows.map((r) => ({ ...r.data, mine: false }))
  if (c.role === "accelerator")
    return rows.filter((r) => r.data.status !== "draft").map((r) => ({ ...r.data, mine: false, feedback: [] }))

  // Startup of niet ingelogd: eigen pitches volledig, van anderen alleen het openbare profiel (één per startup)
  const out: Pitch[] = []
  const listed = new Set<string>()
  for (const r of [...rows].reverse()) {
    if (c.userId && r.owner_id === c.userId) out.push({ ...r.data, mine: true })
    else if (r.data.public) {
      // Eén openbare vermelding per startup (de voorbeeldstartups hebben allemaal dezelfde eigenaar)
      const key = r.owner_id === DEMO_OWNER ? r.id : r.owner_id
      if (listed.has(key)) continue
      listed.add(key)
      out.push(publicView(r.data))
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
  if (row.owner_id !== c.userId) throw new Error("Not your pitch")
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
  const profile = await getProfileFor(c.userId, c.name, c.photo)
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
  await sql`INSERT INTO pitches (id, owner_id, data) VALUES (${data.id}, ${c.userId}, ${JSON.stringify(data)})`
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
  await changeOwn(id, () => allowed)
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
  await sql`DELETE FROM pitches WHERE id = ${id} AND owner_id = ${c.userId}`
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
  await requireRole("accelerator")
  const row = await loadPitch(id)
  if (row.data.status === "draft") throw new Error("Not listed")
  await writePitch(id, { ...row.data, invites: [...(row.data.invites ?? []), { ...inv, at: now() }] })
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
  public: false,
  team: name ? [{ name, role: "Founder", photo }] : [],
})

async function getProfileFor(userId: string, name: string, photo: string): Promise<Profile> {
  const [row] = (await sql`SELECT data FROM profiles WHERE user_id = ${userId}`) as { data: Profile }[]
  return row ? { ...emptyProfile(), ...row.data } : emptyProfile(name, photo)
}

export async function fetchProfile(): Promise<Profile> {
  const c = await ctx()
  return c.userId ? getProfileFor(c.userId, c.name, c.photo) : emptyProfile()
}

export async function saveProfile(profile: Profile) {
  const c = await requireUser()
  await sql`INSERT INTO profiles (user_id, data) VALUES (${c.userId}, ${JSON.stringify(profile)})
    ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data`
  // Bedrijfsgegevens ook op de pitches zetten (zo zien coach, accelerators en de homepage ze)
  const rows = (await sql`SELECT id, owner_id, data FROM pitches WHERE owner_id = ${c.userId}`) as Row[]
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
      : await sql`SELECT owner_id, data FROM trainings WHERE owner_id = ${c.userId} ORDER BY created_at DESC`
  ) as { owner_id: string; data: TrainingRequest }[]
  return rows.map((r) => ({ ...r.data, mine: r.owner_id === c.userId }))
}

export async function requestTraining(t: TrainingRequest) {
  const c = await requireUser()
  const profile = await getProfileFor(c.userId, c.name, c.photo)
  const data = { ...t, mine: undefined, company: profile.company || t.company, status: "requested", createdAt: now() }
  await sql`INSERT INTO trainings (id, owner_id, data) VALUES (${t.id}, ${c.userId}, ${JSON.stringify(data)})`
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

