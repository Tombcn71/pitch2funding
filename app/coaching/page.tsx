import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { coach } from "@/lib/coach"
import { TRAINING_TYPES, type TrainingType } from "@/lib/training-types"
import { RequestTrainingButton } from "@/components/request-training"

export const metadata = { title: "Coaching & pricing" }

const free = [
  "AI pitch generator — unlimited pitches and versions",
  "Practise yourself with the teleprompter",
  "Your own startup space with company profile and team",
  "Pitch events agenda",
]

const paid: { type: TrainingType; points: string[] }[] = [
  {
    type: "review",
    points: ["Feedback on every part of your pitch and script", "Delivered in your startup space", "Needed to be marked ready to apply"],
  },
  {
    type: "coaching",
    points: ["1 hour, online or in person", "Content, voice, body language", "Practise your pitch live with feedback"],
  },
  {
    type: "workshop",
    points: ["4 hours with the whole group", "Train your whole team, a class or a group of founders", "Price per group, online or in person"],
  },
]

export default function CoachingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Martina */}
      <section className="flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coach.photo} alt={coach.name} className="h-28 w-28 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32" />
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted">Your coach</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{coach.name}</h1>
          <p className="mt-1 text-muted">{coach.title}</p>
          <p className="mt-3 max-w-2xl leading-relaxed">{coach.bio}</p>
          <p className="mt-2 text-sm text-muted">
            {coach.languages} · {coach.location} ·{" "}
            <a href={coach.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">
              LinkedIn
            </a>
          </p>
        </div>
      </section>

      {/* Prijzen */}
      <section className="mt-16">
        <h2 className="text-3xl font-semibold tracking-tight">Pricing</h2>
        <p className="mt-2 max-w-2xl text-muted">
          The platform is free. Want personal help? Order a training from {coach.firstName} whenever you need it — no
          subscription.
        </p>

        {/* Gratis */}
        <div className="mt-8 grid gap-6 rounded-2xl border border-line p-6 sm:p-8 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted">Platform</p>
            <p className="mt-2 text-4xl font-semibold tracking-tight">Free</p>
            <p className="mt-1 text-sm text-muted">For every startup, forever.</p>
            <Link href="/pitch" className="btn-primary mt-5">
              Build your pitch <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="grid gap-3 text-sm">
            {free.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Losse trainingen */}
        <p className="mt-10 text-xs font-medium uppercase tracking-widest text-muted">Trainings with {coach.firstName} — order separately</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {paid.map(({ type, points }) => {
            const t = TRAINING_TYPES[type]
            return (
              <div key={type} className="flex flex-col rounded-2xl border border-line p-6">
                <p className="font-semibold">{t.title}</p>
                <p className="mt-1 text-sm text-muted">{t.text}</p>
                <p className="mt-5 text-3xl font-semibold tracking-tight">{t.price}</p>
                <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                  {points.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <RequestTrainingButton
                  defaultType={type}
                  label={type === "workshop" ? "Request group programme" : "Order"}
                  className={`${type === "coaching" ? "btn-primary" : "btn-secondary"} mt-6 w-full`}
                />
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line p-6">
          <div>
            <p className="font-semibold">Keynotes for events</p>
            <p className="mt-1 text-sm text-muted">A keynote on pitching for your conference or event. Price on request.</p>
          </div>
          <a href="/contact?topic=keynote" className="btn-secondary">
            Ask for a keynote
          </a>
        </div>
      </section>

      <div className="mt-16 rounded-2xl border border-line bg-subtle p-6 sm:p-8">
        <p className="font-semibold">Questions first?</p>
        <p className="mt-1 text-sm text-muted">Send {coach.firstName} a message — she will get back to you personally.</p>
        <Link href="/contact" className="btn-secondary mt-4">
          Contact {coach.firstName}
        </Link>
      </div>
    </div>
  )
}
