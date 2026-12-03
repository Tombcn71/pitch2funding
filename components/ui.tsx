import type { PitchStatus } from "@/lib/store"
import { statusLabels } from "@/lib/pitch-canvas"

const statusStyle: Record<PitchStatus, string> = {
  draft: "border-line text-muted",
  in_review: "border-fg/40 text-fg",
  feedback: "border-fg text-fg",
  investment_ready: "border-transparent bg-success-soft text-success",
}

export function StatusBadge({ status }: { status: PitchStatus }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[status]}`}>
      {statusLabels[status]}
    </span>
  )
}

export function Loading() {
  return <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-muted sm:px-6">Loading…</div>
}

export function NotFound({ back, label }: { back: string; label: string }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
      <p className="text-muted">This pitch doesn&apos;t exist (anymore).</p>
      <a href={back} className="btn-secondary mt-6">
        {label}
      </a>
    </div>
  )
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-medium uppercase tracking-widest text-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

export function daysUntil(date: string) {
  return Math.ceil((new Date(date + "T00:00:00").getTime() - Date.now()) / 86_400_000)
}
