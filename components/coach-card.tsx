import Link from "next/link"
import { coach } from "@/lib/coach"
import { Avatar } from "./avatar"
import { RequestTrainingButton } from "./request-training"

/** Kaartje "Your coach" voor startups. `compact` = zonder knoppen (zijbalk). */
export function CoachCard({ compact = false, className = "", pitchId }: { compact?: boolean; className?: string; pitchId?: string }) {
  return (
    <section className={`rounded-xl border border-line p-5 ${className}`}>
      <p className="text-xs font-medium uppercase tracking-widest text-muted">Your coach</p>
      <div className="mt-3 flex items-center gap-3">
        <Avatar src={coach.photo} name={coach.name} size={compact ? 44 : 56} />
        <div className="min-w-0">
          <p className="font-semibold">{coach.name}</p>
          <p className="text-sm text-muted">{coach.title}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed">{coach.bio}</p>
      <p className="mt-2 text-xs text-muted">
        {coach.languages} · {coach.location}
      </p>
      {compact ? (
        <RequestTrainingButton pitchId={pitchId} className="btn-secondary mt-4 w-full" />
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <RequestTrainingButton pitchId={pitchId} />
          <Link href="/contact?topic=keynote" className="btn-secondary">
            Keynotes for events
          </Link>
        </div>
      )}
    </section>
  )
}
