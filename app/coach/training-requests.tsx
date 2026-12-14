"use client"

import { Check } from "lucide-react"
import { useAllPitches } from "@/lib/store"
import { confirmTraining, formatDay, SLOTS, coachTrainings, TRAINING_TYPES } from "@/lib/trainings"
import { CompanyLogo } from "@/components/company-logo"

/** Trainingsaanvragen van startups, bovenaan het coach-dashboard. */
export function TrainingRequests() {
  const data = coachTrainings.use()
  const pitches = useAllPitches() ?? []
  if (!data) return null
  const list = [...data.list].sort((a, b) => (a.status === b.status ? a.date.localeCompare(b.date) : a.status === "requested" ? -1 : 1))
  if (list.length === 0) return null
  const open = list.filter((t) => t.status === "requested").length

  return (
    <section className="mb-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Training requests</h2>
        <p className="text-sm text-muted">{open} waiting for you</p>
      </div>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
        {list.map((t) => {
          const pitch = pitches.find((p) => p.id === t.pitchId)
          return (
            <li key={t.id} className="flex flex-wrap items-start gap-4 p-4 sm:p-5">
              <CompanyLogo pitch={pitch ?? { id: t.pitchId ?? t.id, mine: t.mine, company: t.company }} size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {t.company} <span className="font-normal text-muted">· {TRAINING_TYPES[t.type].title}</span>
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {formatDay(t.date)} · {SLOTS[t.slot]} · {t.format === "online" ? "Online" : "In person"}
                </p>
                {t.message && <p className="mt-2 text-sm leading-relaxed">&ldquo;{t.message}&rdquo;</p>}
              </div>
              {t.status === "requested" ? (
                <button onClick={() => confirmTraining(t.id)} className="btn-primary px-4 py-2">
                  <Check className="h-4 w-4" /> Confirm
                </button>
              ) : (
                <span className="rounded-full border border-transparent bg-success-soft text-success px-2.5 py-0.5 text-xs font-medium">Confirmed</span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
