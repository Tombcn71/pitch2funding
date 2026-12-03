"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, Copy, Download, FolderPlus, Loader2, Printer, X } from "lucide-react"
import { store } from "@/lib/store"
import { canvasFields, emptyCanvas, type CanvasKey, type PitchCanvas } from "@/lib/pitch-canvas"
import { generatePitch } from "@/lib/generate-pitch"
import { PitchMarkdown } from "@/components/pitch-markdown"

const DRAFT_KEY = "pitch-canvas-draft"

export default function PitchPage() {
  const [canvas, setCanvas] = useState<PitchCanvas>(emptyCanvas)
  const [pitch, setPitch] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showOffer, setShowOffer] = useState(false)
  const router = useRouter()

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
    setTimeout(() => setShowOffer(true), 4000)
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
            <button
              onClick={() => {
                const title = canvas.problem.split("\n")[0].slice(0, 60) || "My pitch"
                router.push(`/space/${store.createPitch({ canvas, script: pitch, title })}`)
              }}
              className="btn-primary"
            >
              <FolderPlus className="h-4 w-4" /> Save to my space
            </button>
          </div>
        </div>

        <article id="pitch-output" className="rounded-xl border border-line p-6 sm:p-10">
          <p className="mb-2 text-xs font-medium uppercase tracking-widest text-muted">Your pitch</p>
          <PitchMarkdown text={pitch} />
        </article>

        <CoachingOffer className="mt-10" />

        {showOffer && (
          <div className="fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md rounded-xl border border-line bg-bg p-5 shadow-2xl sm:right-6 sm:left-auto sm:mx-0 print:hidden">
            <button
              onClick={() => setShowOffer(false)}
              aria-label="Close"
              className="absolute top-3 right-3 cursor-pointer text-muted hover:text-fg"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="font-semibold">Your pitch is written. Now make it land.</p>
            <p className="mt-1 text-sm text-muted">
              Get personal feedback from a pitch coach before you go on stage.
            </p>
            <div className="mt-4 flex gap-2">
              <Link href="/coaching" className="btn-primary">
                Get a pitch review
              </Link>
              <button onClick={() => setShowOffer(false)} className="btn-secondary">
                Not now
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pitch Canvas</h1>
      <p className="mt-3 text-muted">
        Fill in the eight building blocks of your pitch. The AI turns them into a clear pitch script.
      </p>

      <form onSubmit={onSubmit} className="mt-10 space-y-7">
        {canvasFields.map((field, i) => (
          <div key={field.key}>
            <label htmlFor={field.key} className="mb-2 flex items-baseline gap-3 text-sm font-medium">
              <span className="w-5 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              {field.label}
            </label>
            <textarea
              id={field.key}
              rows={3}
              required
              value={canvas[field.key]}
              placeholder={field.placeholder}
              onChange={(e) => update(field.key, e.target.value)}
              className="field resize-y"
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
