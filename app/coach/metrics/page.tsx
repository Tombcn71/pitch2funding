import { fetchMetrics } from "@/lib/access"

export const dynamic = "force-dynamic"

const targets = { users: 200, pitches: 100, videos: 50, coaching: 15 } as const
const labels = { users: "Registered users", pitches: "Pitches created", videos: "Videos recorded", coaching: "Coaching requests", passes: "Paid pass purchases" } as const

export default async function Page() {
  const m = await fetchMetrics()
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Beta metrics</h1>
      <p className="mt-2 text-sm text-muted">Distinct browsers, unique pitches and enquiries. Demo startups are excluded.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
          <div key={k} className="rounded-xl border border-line p-5">
            <p className="text-sm text-muted">{labels[k]}</p>
            <p className="mt-1 text-3xl font-semibold">
              {m[k]}
              {k in targets && <span className="text-base font-normal text-muted"> / {targets[k as keyof typeof targets]}</span>}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
