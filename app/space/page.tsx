"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, Mail, MessageSquare, Mic, Plus } from "lucide-react"
import { usePitches, store } from "@/lib/store"
import { emptyCanvas } from "@/lib/pitch-canvas"
import { Loading, StatusBadge, daysUntil, formatDate } from "@/components/ui"
import { Avatar } from "@/components/avatar"
import { CompanyProfile } from "@/components/company-profile"
import { TeamCard } from "@/components/team-card"
import { CoachCard } from "@/components/coach-card"
import { useProfile, saveProfile } from "@/lib/profile"
import { NotificationBell } from "@/components/notification-bell"
import { startupInbox, startupNotifications } from "@/lib/notifications"
import { RequestTrainingButton } from "@/components/request-training"
import { trainings, TRAINING_TYPES, SLOTS, formatDay } from "@/lib/trainings"

export default function SpacePage() {
  const all = usePitches()
  const profile = useProfile()
  const inbox = startupInbox.use()
  const training = trainings.use()
  const router = useRouter()
  if (!all || !profile || !inbox || !training) return <Loading />
  const myTrainings = training.list.filter((t) => t.mine)
  const mine = all.filter((p) => p.mine)
  const invitations = mine
    .flatMap((p) => (p.invites ?? []).map((invite) => ({ pitchId: p.id, invite })))
    .sort((a, b) => b.invite.at.localeCompare(a.invite.at))

  const create = async () => router.push(`/space/${await store.createPitch({ canvas: emptyCanvas })}`)
  const upcoming = mine
    .filter((p) => p.pitchDate && daysUntil(p.pitchDate) >= 0)
    .sort((a, b) => a.pitchDate!.localeCompare(b.pitchDate!))[0]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-widest text-muted">Startup space</p>
        <div className="flex items-center gap-2">
          <RequestTrainingButton />
          <NotificationBell
            items={startupNotifications(all, inbox.seenAt, training.list)}
            onSeen={() => startupInbox.update({ seenAt: new Date().toISOString() })}
          />
        </div>
      </div>
      <CompanyProfile profile={profile} editable />
      <TeamCard />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-5 py-4">
        <div>
          <p className="text-sm font-medium">Pitch live</p>
          <p className="text-xs text-muted">Show your words as live subtitles on a big screen — for practice or your real pitch.</p>
        </div>
        <Link href="/space/live" className="btn-secondary">
          <Mic className="h-4 w-4" /> Open Pitch live
        </Link>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-5 py-4">
        <div>
          <p className="text-sm font-medium">Public startup page</p>
          <p className="text-xs text-muted">
            Your page shows your team, video and pitch to everyone, once you add them. Numbers and feedback stay private.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {profile.public && mine[0] && (mine[mine.length - 1].videoUrl || mine[mine.length - 1].canvas.solution) && (
            <Link href={`/startups/${mine[mine.length - 1].id}`} className="text-sm underline underline-offset-4">
              View
            </Link>
          )}
          <button
            role="switch"
            aria-checked={profile.public}
            aria-label="Public profile"
            onClick={() => saveProfile({ ...profile, public: !profile.public })}
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
              profile.public ? "border-fg bg-fg" : "border-line bg-subtle"
            }`}
          >
            <span
              className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all ${
                profile.public ? "left-[22px] bg-bg" : "left-[3px] bg-fg"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">My pitches</h1>
        <button onClick={create} className="btn-primary">
          <Plus className="h-4 w-4" /> New pitch
        </button>
      </div>

      {upcoming && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-subtle p-5">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0" />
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

      {mine.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-line p-12 text-center">
          <p className="text-muted">No pitches yet.</p>
          <button onClick={create} className="btn-primary mt-4">
            Start your first pitch
          </button>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line rounded-xl border border-line">
          {mine.map((p) => (
            <li key={p.id}>
              <Link href={`/space/${p.id}`} className="flex flex-wrap items-center justify-between gap-3 p-5 hover:bg-subtle">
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

      {invitations.length > 0 && (
        <section id="invitations" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-semibold tracking-tight">Invitations</h2>
          <p className="mt-1 text-sm text-muted">Accelerator programmes that saw your pitch and want to meet you.</p>
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {invitations.map(({ pitchId, invite: i }) => (
              <li key={i.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="flex min-w-0 flex-1 gap-3">
                  <Avatar name={i.programme} size={40} />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {i.programme} invited you to {i.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {i.date ? `${formatDate(i.date)} · ${i.city}` : i.city} · from {i.from}
                    </p>
                    {i.message && (
                      <p className="mt-2 flex gap-2 text-sm">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" /> &ldquo;{i.message}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
                {i.response ? (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      i.response === "accepted" ? "border-transparent bg-success-soft text-success" : "border-line text-muted"
                    }`}
                  >
                    {i.response === "accepted" ? "Accepted" : "Declined"}
                  </span>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => store.respondToInvite(pitchId, i.id, "declined")} className="btn-secondary">
                      Decline
                    </button>
                    <button onClick={() => store.respondToInvite(pitchId, i.id, "accepted")} className="btn-primary">
                      Accept
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {myTrainings.length > 0 && (
        <section id="trainings" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-semibold tracking-tight">Trainings</h2>
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {myTrainings.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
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
        </section>
      )}

      <CoachCard className="mt-12" />
    </div>
  )
}
