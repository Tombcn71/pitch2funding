"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, Copy, Download, FolderPlus, Loader2, Printer } from "lucide-react"
import { useAuth } from "@clerk/nextjs"
import { store } from "@/lib/store"
import { canvasFields, emptyCanvas, type CanvasKey, type PitchCanvas } from "@/lib/pitch-canvas"
import { generatePitch } from "@/lib/generate-pitch"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { savePending } from "@/lib/pending-pitch"
import { coach } from "@/lib/coach"
import { VoiceTextarea } from "@/components/voice-textarea"

const DRAFT_KEY = "pitch-canvas-draft"

export default function PitchPage() {
  const [canvas, setCanvas] = useState<PitchCanvas>(emptyCanvas)
  const [pitch, setPitch] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()
  const { isSignedIn } = useAuth()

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
    const result = await generatePitch(canvas).catch(() => ({
      ok: false as const,
      error: "Could not reach the server. Please try again.",
    }))
    setLoading(false)
    if (!result.ok) return setError(result.error)
    setPitch(result.pitch)
    window.scrollTo({ top: 0 })
  }

  /** Ingelogd: meteen opslaan. Anders: pitch bewaren, gratis account aanmaken, daarna in My space zetten. */
  async function save(via: "sign-up" | "sign-in" = "sign-up") {
    const title = canvas.problem.split("\n")[0].slice(0, 60) || "My pitch"
    if (isSignedIn) {
      const id = await store.createPitch({ canvas, script: pitch, title })
      router.push(`/space/${id}?tab=practice&saved=1`)
      return
    }
    savePending({ canvas, script: pitch, title })
    router.push(`/${via}?next=${encodeURIComponent("/onboarding/claim")}`)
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
            <button onClick={() => save()} className="btn-primary">
              <FolderPlus className="h-4 w-4" /> Save to my space
            </button>
          </div>
        </div>

        <article id="pitch-output" className="rounded-xl border border-line p-6 sm:p-10">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted">Your pitch</p>
          <PitchMarkdown text={pitch} />
        </article>

        <SaveBlock signedIn={!!isSignedIn} onSave={save} />

        <CoachingOffer className="mt-10" />

      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pitch Canvas</h1>
      <p className="mt-3 text-muted">
        Fill in the eight building blocks of your pitch — type or tap the microphone and just say it. The AI turns them into a clear pitch script.
      </p>

      <form onSubmit={onSubmit} className="mt-10 space-y-7">
        {canvasFields.map((field, i) => (
          <div key={field.key}>
            <label htmlFor={field.key} className="mb-2 flex items-baseline gap-3 text-sm font-medium">
              <span className="w-5 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {field.label}
            </label>
            <VoiceTextarea
              id={field.key}
              rows={5}
              required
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
    </div>
  )
}

function SaveBlock({ signedIn, onSave }: { signedIn: boolean; onSave: (via?: "sign-up" | "sign-in") => void }) {
  return (
    <section className="mt-10 rounded-2xl bg-fg p-6 text-bg sm:p-8 print:hidden">
      <h2 className="text-2xl font-semibold tracking-tight">
        {signedIn ? "Save your pitch and start practising" : "Save your pitch — create a free account"}
      </h2>
      <p className="mt-2 max-w-xl text-sm opacity-70">
        Practise it with the teleprompter, get feedback from {coach.firstName} and get found by accelerators.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          onClick={() => onSave()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-bg px-6 py-3 text-sm font-medium text-fg hover:opacity-90"
        >
          {signedIn ? "Save to my space" : "Create free account"} <ArrowRight className="h-4 w-4" />
        </button>
        {!signedIn && (
          <button
            onClick={() => onSave("sign-in")}
            className="cursor-pointer text-sm underline underline-offset-4 opacity-80 hover:opacity-100"
          >
            Already have an account? Sign in
          </button>
        )}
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
