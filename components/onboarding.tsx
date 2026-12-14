"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

const KEY = "p2f-onboarding"

export const goals = [
  ["investor", "Investor meeting"],
  ["demo_day", "Demo Day"],
  ["accelerator", "Accelerator application"],
  ["competition", "Startup competition"],
  ["academic", "Academic presentation"],
  ["business", "Business presentation"],
] as const
const roles = ["Founder", "Student", "Business Professional", "Educator", "Accelerator Manager", "Pitch Coach"]
const timings = ["Within 48 hours", "This week", "Within two weeks", "This month", "Just practising"]

export type Answers = { role?: string; goal?: string; timing?: string; done?: boolean }

export function loadAnswers(): Answers {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}")
  } catch {
    return {}
  }
}
function saveAnswers(a: Answers) {
  try {
    localStorage.setItem(KEY, JSON.stringify(a))
  } catch {}
}

/** Stepform bij eerste gebruik: één vraag per scherm, voortgang, terug en overslaan. */
export function Onboarding({ onActive }: { onActive?: (active: boolean) => void }) {
  const params = useSearchParams()
  const [a, setA] = useState<Answers>({})
  const [step, setStep] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const saved = loadAnswers()
    const g = params.get("goal")
    if (g && goals.some(([v]) => v === g)) saved.goal = g
    setA(saved)
    setReady(true)
    onActive?.(!saved.done)
  }, [params]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready || a.done) return null

  const steps = [
    { key: "role" as const, q: "What best describes you?", hint: "So we can tailor what we show you.", opts: roles.map((r) => [r, r] as const) },
    { key: "goal" as const, q: "What are you preparing for?", hint: "You can change this later.", opts: goals.map((g) => [g[0], g[1]] as const) },
    { key: "timing" as const, q: "When is your next pitch?", hint: "Just a rough idea is fine.", opts: timings.map((t) => [t, t] as const) },
  ]
  const s = steps[step]
  const finish = (next: Answers) => {
    const done = { ...next, done: true }
    setA(done)
    saveAnswers(done)
    onActive?.(false)
  }
  const pick = (v: string) => {
    const next = { ...a, [s.key]: v }
    setA(next)
    saveAnswers(next)
    if (step < 2) setStep(step + 1)
    else finish(next)
  }
  const skip = () => (step < 2 ? setStep(step + 1) : finish(a))

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center py-10">
      <div className="flex items-center gap-3">
        {steps.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-line"}`} />
        ))}
      </div>
      <p className="mt-8 text-sm font-medium text-primary">
        Step {step + 1} of 3
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{s.q}</h1>
      <p className="mt-2 text-muted">{s.hint}</p>
      <div className="mt-8 grid gap-3">
        {s.opts.map(([v, label]) => {
          const on = a[s.key] === v
          return (
            <button
              key={v}
              type="button"
              onClick={() => pick(v)}
              aria-pressed={on}
              className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border-2 px-5 py-4 text-left text-base font-medium transition-colors ${
                on ? "border-primary bg-accent-soft text-primary" : "border-line bg-card hover:border-primary/50"
              }`}
            >
              {label}
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-primary bg-primary" : "border-line"}`}>
                {on && <span className="h-1.5 w-1.5 rounded-full bg-primary-fg" />}
              </span>
            </button>
          )
        })}
      </div>
      <div className="mt-8 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          className="cursor-pointer text-muted hover:text-fg disabled:invisible"
        >
          ← Back
        </button>
        <button type="button" onClick={skip} className="cursor-pointer text-muted hover:text-fg">
          Skip
        </button>
      </div>
    </div>
  )
}

/** Eén passende uitnodiging na het eerste concept. Sluitbaar, blokkeert niets. */
export function Invitation() {
  const [a, setA] = useState<Answers>({})
  const [hidden, setHidden] = useState(false)
  useEffect(() => setA(loadAnswers()), [])
  if (hidden) return null
  let text = "Want a second opinion on your pitch? Explore coaching with Martina."
  let label = "Explore coaching"
  let href = "/contact?topic=coaching"
  if (a.role === "Educator" || a.role === "Accelerator Manager") {
    text = "Preparing a cohort? See how Pitch2Funding could work in your programme."
    label = "Book a demo"
    href = "/contact?topic=school"
  } else if (a.timing === "Within 48 hours") {
    text = "Pitching soon? Ask Martina about a last-minute review."
    label = "Check availability"
    href = `/contact?topic=coaching&timing=${encodeURIComponent(a.timing)}`
  }
  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-subtle p-5">
      <p className="max-w-md">{text}</p>
      <div className="flex items-center gap-3">
        <Link href={href} className="btn-primary rounded-full">
          {label}
        </Link>
        <button onClick={() => setHidden(true)} className="cursor-pointer text-sm text-muted underline underline-offset-4">
          Dismiss
        </button>
      </div>
    </div>
  )
}
