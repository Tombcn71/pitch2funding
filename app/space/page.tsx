"use client"

import { AccessBanner } from "@/components/access-banner"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, MessageSquare, Plus } from "lucide-react"
import { usePitches, store } from "@/lib/store"
import { emptyCanvas } from "@/lib/pitch-canvas"
import { Loading, StatusBadge, daysUntil, formatDate } from "@/components/ui"
import { PitchMarkdown } from "@/components/pitch-markdown"

export default function PitchesPage() {
  const all = usePitches()
  const router = useRouter()
  if (!all) return <Loading />
  const mine = all.filter((p) => p.mine)
  const upcoming = mine
    .filter((p) => p.pitchDate && daysUntil(p.pitchDate) >= 0)
    .sort((a, b) => a.pitchDate!.localeCompare(b.pitchDate!))[0]

  // De nieuwste pitch met een script: die laten we meteen zien
  const latest = mine.find((p) => p.versions.length > 0)
  const create = async () => router.push(`/space/${await store.createPitch({ canvas: emptyCanvas })}`)

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <AccessBanner />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your pitches</h1>
          <p className="mt-1 text-sm text-muted">Build, practise and record. Open a pitch to work on it.</p>
        </div>
        <button onClick={create} className="btn-primary">
          <Plus className="h-4 w-4" /> New pitch
        </button>
      </div>

      {upcoming && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-subtle p-4">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium">
                You pitch &ldquo;{upcoming.title}&rdquo; in {daysUntil(upcoming.pitchDate!)} days
              </p>
              <p className="text-sm text-muted">Practise with the teleprompter, or let Martina review it first.</p>
            </div>
          </div>
          <Link href={`/space/${upcoming.id}?tab=practice`} className="btn-secondary">
            Practise now
          </Link>
        </div>
      )}

      {latest && (
        <section className="mt-6 rounded-2xl border border-line bg-card p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-widest text-muted">Your pitch</p>
              <h2 className="mt-1 truncate text-xl font-semibold tracking-tight">{latest.title}</h2>
            </div>
            <div className="flex gap-2">
              <Link href={`/space/${latest.id}?tab=script`} className="btn-secondary">
                Open
              </Link>
              <Link href={`/space/${latest.id}?tab=practice`} className="btn-primary">
                Practise
              </Link>
            </div>
          </div>
          <article className="mt-6">
            <PitchMarkdown text={latest.versions[0].script} />
          </article>
        </section>
      )}

      {mine.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line p-12 text-center">
          <p className="font-medium">No pitches yet</p>
          <p className="mt-1 text-sm text-muted">Answer the Pitch Canvas questions and get your first pitch script.</p>
          <button onClick={create} className="btn-primary mt-5">
            <Plus className="h-4 w-4" /> Start your first pitch
          </button>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card">
          {mine.map((p) => (
            <li key={p.id}>
              <Link href={`/space/${p.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-subtle sm:p-5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                    <span>Updated {formatDate(p.updatedAt)}</span>
                    <span>
                      {p.versions.length} version{p.versions.length === 1 ? "" : "s"}
                    </span>
                    {p.feedback.length > 0 && (
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5" /> {p.feedback.length} feedback
                      </span>
                    )}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}

    </div>
  )
}
