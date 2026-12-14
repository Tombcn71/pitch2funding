"use server"

/** 14 dagen gratis, daarna eenmalig een pas van 30 dagen. Na afloop blijft het werk leesbaar. */
import { ensureDb, sql } from "./db"
import { getUid, isCoach } from "./identity"

const DAY = 86400000
export type Access = { state: "trial" | "pass" | "expired"; until: string; daysLeft: number; canBuy: boolean }

export async function fetchAccess(): Promise<Access | null> {
  const uid = await getUid()
  if (!uid) return null
  await ensureDb()
  await sql`INSERT INTO access (user_id) VALUES (${uid}) ON CONFLICT DO NOTHING`
  const [r] = (await sql`SELECT trial_start, pass_until FROM access WHERE user_id = ${uid}`) as { trial_start: string; pass_until: string | null }[]
  const trialEnd = new Date(r.trial_start).getTime() + 14 * DAY
  const passEnd = r.pass_until ? new Date(r.pass_until).getTime() : 0
  const end = Math.max(trialEnd, passEnd)
  const t = Date.now()
  return {
    state: t > end ? "expired" : passEnd > t ? "pass" : "trial",
    until: new Date(end).toISOString(),
    daysLeft: Math.max(0, Math.ceil((end - t) / DAY)),
    canBuy: !!process.env.STRIPE_SECRET_KEY,
  }
}

/** Start betaling (Stripe Checkout). Alleen actief als STRIPE_SECRET_KEY is ingesteld. */
export async function startCheckout(origin: string): Promise<string | null> {
  const key = process.env.STRIPE_SECRET_KEY
  const uid = await getUid()
  if (!key || !uid) return null
  const body = new URLSearchParams({
    mode: "payment",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": "900",
    "line_items[0][price_data][product_data][name]": "Pitch2Funding pass, 30 days",
    "line_items[0][quantity]": "1",
    client_reference_id: uid,
    success_url: `${origin}/space?paid=1`,
    cancel_url: `${origin}/space`,
  })
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const json = (await res.json()) as { url?: string }
  return json.url ?? null
}

export async function fetchMetrics() {
  if (!(await isCoach())) throw new Error("Not allowed")
  await ensureDb()
  const one = async (q: Promise<unknown>) => ((await q) as { n: number }[])[0].n
  return {
    users: await one(sql`SELECT count(*)::int AS n FROM access`),
    pitches: await one(sql`SELECT count(*)::int AS n FROM pitches WHERE owner_id <> 'demo'`),
    videos: await one(sql`SELECT count(*)::int AS n FROM pitches WHERE owner_id <> 'demo' AND coalesce(data->>'videoUrl','') <> ''`),
    coaching: await one(sql`SELECT count(*)::int AS n FROM trainings WHERE owner_id <> 'demo'`),
    passes: await one(sql`SELECT count(*)::int AS n FROM access WHERE pass_bought_at IS NOT NULL`),
  }
}
