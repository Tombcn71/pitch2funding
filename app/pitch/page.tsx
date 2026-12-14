"use client"

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, Copy, Download, FolderPlus, Loader2, Printer } from "lucide-react"
import { store } from "@/lib/store"
import { DEFAULT_LENGTH, QUESTION_COUNT, canvasFields, emptyCanvas, type PitchLength, type CanvasKey, type PitchCanvas } from "@/lib/pitch-canvas"
import { generatePitch } from "@/lib/generate-pitch"
import { LengthSwitch } from "@/components/length-switch"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { coach } from "@/lib/coach"
import { Invitation, Onboarding } from "@/components/onboarding"
import { VoiceTextarea } from "@/components/voice-textarea"

const DRAFT_KEY = "pitch-canvas-draft"

export default function PitchPage() {
  const [canvas, setCanvas] = useState<PitchCanvas>(emptyCanvas)
  const [pitch, setPitch] = useState("")
  const [minutes, setMinutes] = useState<PitchLength>(DEFAULT_LENGTH)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [onboarding, setOnboarding] = useState(false)
  const router = useRouter()
  const saveRef = useRef<HTMLDivElement>(null)

  // Pitch klaar: scroll vanzelf naar de knop om op te slaan
  useEffect(() => {
    if (!pitch) return
    const t = setTimeout(() => saveRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 700)
    return () => clearTimeout(t)
  }, [pitch])

  // Concept bewaren in de browser, zodat niets verloren gaat bij een refresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) setCanvas({ ...emptyCanvas, ...JSON.parse(saved) })
    } catch {}
  }, [])

  const update = (key: CanvasKey, value: string) => {
    const next = { ...canvas, [key]: value }
    setCanvas(next)
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(next))
    } catch {}
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await generatePitch(canvas, minutes).catch(() => ({
      ok: false as const,
      error: "Could not reach the server. Please try again.",
    }))
    setLoading(false)
    if (!result.ok) return setError(result.error)
    setPitch(result.pitch)
  }

  /** Pitch opslaan in het dashboard en er meteen naartoe gaan. */
  async function save() {
    const title = canvas.problem.split("\n")[0].slice(0, 60) || "My pitch"
    const id = await store.createPitch({ canvas, script: pitch, title })
    router.push(`/space/${id}?tab=script&saved=1`)
  }

  function copy() {
    navigator.clipboard.writeText(pitch)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function download() {
    const url = URL.createObjectURL(new Blob([pitch], { type: "text/markdown" }))
    const a = Object.assign(document.createElement("a"), { href: url, download: "pitch2funding-pitch.md" })
    a.click()
    URL.revokeObjectURL(url)
  }

  if (pitch) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button onClick={() => setPitch("")} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" /> Edit canvas
          </button>
          <div className="flex flex-wrap gap-2">
            <button onClick={copy} className="btn-secondary">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button onClick={() => window.print()} className="btn-secondary">
              <Printer className="h-4 w-4" /> Print
            </button>
            <button onClick={download} className="btn-secondary">
              <Download className="h-4 w-4" /> Download
            </button>
            <button onClick={() => void save()} className="btn-primary">
              <FolderPlus className="h-4 w-4" /> Save to dashboard
            </button>
          </div>
        </div>

        <article id="pitch-output" className="rounded-xl border border-line p-6 sm:p-10">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted">Your pitch</p>
          <PitchMarkdown text={pitch} />
        </article>

        <div ref={saveRef} className="scroll-mt-24">
          <SaveBlock onSave={save} />
        </div>

        <Invitation />

        <CoachingOffer className="mt-10" />

      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense>
        <Onboarding onActive={setOnboarding} />
      </Suspense>
      {onboarding ? null : (<>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pitch Canvas</h1>
      <p className="mt-3 text-muted">
        Answer the {QUESTION_COUNT} questions of the Pitch Canvas — type, or tap the microphone and just say it. The AI turns your answers into a clear pitch script.
      </p>

      <LengthSwitch value={minutes} onChange={setMinutes} className="mt-8" />

      <form onSubmit={onSubmit} className="mt-8 space-y-7">
        {canvasFields.map((field, i) => (
          <div key={field.key}>
            <label htmlFor={field.key} className="mb-2 flex items-baseline gap-3 text-sm font-medium">
              <span className="w-5 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {field.label}
              {"optional" in field && field.optional && <span className="text-xs font-normal text-muted">optional</span>}
            </label>
            <p className="mb-2 pl-8 text-xs leading-relaxed text-muted">{field.hint}</p>
            <VoiceTextarea
              id={field.key}
              rows={5}
              required={!("optional" in field && field.optional)}
              value={canvas[field.key]}
              placeholder={field.placeholder}
              onValueChange={(v) => update(field.key, v)}
              className="field resize-none"
            />
          </div>
        ))}

        {error && (
          <p role="alert" className="rounded-md border border-danger/40 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-3 sm:w-auto">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Writing your pitch…" : "Generate my pitch"}
        </button>
      </form>
      </>)}
    </div>
  )
}

function SaveBlock({ onSave }: { onSave: () => void }) {
  return (
    <section className="mt-10 rounded-2xl bg-fg p-6 text-bg sm:p-8 print:hidden">
      <h2 className="text-2xl font-semibold tracking-tight">Save your pitch — create a free account</h2>
      <p className="mt-2 max-w-xl text-sm opacity-70">
        Create your account, name your startup and invite your team. Practise with the teleprompter and get feedback from {coach.firstName}.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          onClick={onSave}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg px-6 py-3 text-sm font-medium text-fg hover:opacity-90"
        >
          Create free account <ArrowRight className="h-4 w-4" />
        </button>
        <button onClick={onSave} className="cursor-pointer text-sm underline underline-offset-4 opacity-80 hover:opacity-100">
          Already have an account? Sign in
        </button>
      </div>
    </section>
  )
}

function CoachingOffer({ className = "" }: { className?: string }) {
  const offers = [
    { title: "Pitch review", text: "Written feedback on your script from a certified coach." },
    { title: "1-on-1 coaching", text: "Practise delivery, voice and stage presence." },
    { title: "Workshop for your team", text: "Get your whole team pitching with confidence." },
  ]
  return (
    <section className={`print:hidden ${className}`}>
      <h2 className="text-lg font-semibold">Take your pitch further</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {offers.map((o) => (
          <Link
            key={o.title}
            href="/coaching"
            className="rounded-xl border border-line p-5 transition-colors hover:border-fg"
          >
            <p className="font-medium">{o.title}</p>
            <p className="mt-1 text-sm text-muted">{o.text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
