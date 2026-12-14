import crypto from "node:crypto"
import { ensureDb, sql } from "@/lib/db"

/** Stripe-webhook: na een geslaagde betaling krijgt de gebruiker 30 dagen erbij. */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const raw = await req.text()
  const sig = req.headers.get("stripe-signature") ?? ""
  if (!secret) return new Response("not configured", { status: 503 })
  const parts = Object.fromEntries(sig.split(",").map((x) => x.split("=") as [string, string]))
  const expected = crypto.createHmac("sha256", secret).update(`${parts.t}.${raw}`).digest("hex")
  if (!parts.v1 || parts.v1.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected)))
    return new Response("bad signature", { status: 400 })
  const event = JSON.parse(raw) as { type: string; data: { object: { client_reference_id?: string; payment_status?: string } } }
  const o = event.data.object
  if (event.type === "checkout.session.completed" && o.payment_status === "paid" && o.client_reference_id) {
    await ensureDb()
    await sql`INSERT INTO access (user_id) VALUES (${o.client_reference_id}) ON CONFLICT DO NOTHING`
    await sql`UPDATE access SET pass_until = greatest(coalesce(pass_until, now()), trial_start + interval '14 days', now()) + interval '30 days', pass_bought_at = now() WHERE user_id = ${o.client_reference_id}`
  }
  return new Response("ok")
}
