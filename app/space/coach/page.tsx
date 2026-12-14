"use client"

import { Loading } from "@/components/ui"
import { CoachCard } from "@/components/coach-card"
import { trainings, TRAINING_TYPES, SLOTS, formatDay } from "@/lib/trainings"

export default function CoachPage() {
  const training = trainings.use()
  if (!training) return <Loading />
  const mine = training.list.filter((t) => t.mine)

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Your coach</h1>
      <p className="mt-1 text-sm text-muted">Request training and follow your requests.</p>

      <CoachCard className="mt-6" />

      <section id="trainings" className="mt-10 scroll-mt-24">
        <h2 className="text-lg font-semibold tracking-tight">Your training requests</h2>
        {mine.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">No requests yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
            {mine.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div>
                  <p className="font-medium">{TRAINING_TYPES[t.type].title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {formatDay(t.date)} · {SLOTS[t.slot]} · {t.format === "online" ? "Online" : "In person"}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    t.status === "confirmed" ? "border-transparent bg-success-soft text-success" : "border-line text-muted"
                  }`}
                >
                  {t.status === "confirmed" ? "Confirmed" : "Waiting for confirmation"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
