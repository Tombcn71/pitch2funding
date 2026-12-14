"use client"

import { VoiceTextarea } from "@/components/voice-textarea"
import { useEffect, useRef, useState } from "react"
import { CalendarDays, Clock, Loader2, Minus, Pause, Pencil, Play, Plus, RotateCcw, Send, Sparkles } from "lucide-react"
import { store, type Pitch } from "@/lib/store"
import { DEFAULT_LENGTH, REQUIRED_COUNT, canvasFields, requiredFields, type CanvasKey, type PitchLength } from "@/lib/pitch-canvas"
import { LengthSwitch } from "@/components/length-switch"
import { generatePitch } from "@/lib/generate-pitch"
import { PitchMarkdown } from "@/components/pitch-markdown"
import { FeedbackNote } from "@/components/feedback-note"
import { daysUntil, formatDate } from "@/components/ui"
import { CoachCard } from "@/components/coach-card"
import { VideoRecorder } from "@/components/video-recorder"
import { VideoEmbed } from "@/components/video-embed"

/* ---------------- Canvas ---------------- */

export function CanvasTab({ pitch, onGenerated }: { pitch: Pitch; onGenerated: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [minutes, setMinutes] = useState<PitchLength>(DEFAULT_LENGTH)
  const filled = requiredFields.filter((f) => pitch.canvas[f.key].trim()).length

  const set = (key: CanvasKey, value: string) => store.update(pitch.id, { canvas: { ...pitch.canvas, [key]: value } })

  async function generate() {
    setLoading(true)
    setError(null)
    const result = await generatePitch(pitch.canvas, minutes).catch(() => ({ ok: false as const, error: "Could not reach the server." }))
    setLoading(false)
    if (!result.ok) return setError(result.error)
    store.addVersion(pitch.id, result.pitch, "ai")
    onGenerated()
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_260px]">
      <div className="space-y-7">
        {canvasFields.map((field, i) => {
          const notes = pitch.feedback.filter((f) => f.section === field.key)
          return (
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
                value={pitch.canvas[field.key]}
                placeholder={field.placeholder}
                onValueChange={(v) => set(field.key, v)}
                className="field resize-none"
              />
              {notes.map((n) => (
                <FeedbackNote key={n.id} note={n} className="mt-2" />
              ))}
            </div>
          )
        })}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border border-line p-5">
          <p className="text-sm text-muted">Canvas complete</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{filled} / {REQUIRED_COUNT}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-subtle">
            <div className="h-full bg-fg transition-all" style={{ width: `${(filled / REQUIRED_COUNT) * 100}%` }} />
          </div>
          <LengthSwitch value={minutes} onChange={setMinutes} className="mt-5" />
          <p className="mt-4 text-xs text-muted">Changes are saved automatically.</p>
          <button onClick={generate} disabled={loading || filled < REQUIRED_COUNT} className="btn-primary mt-5 w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Writing…" : pitch.versions.length ? "Generate new version" : "Generate script"}
          </button>
          {filled < REQUIRED_COUNT && <p className="mt-2 text-xs text-muted">Answer the {REQUIRED_COUNT - filled} remaining required question{REQUIRED_COUNT - filled === 1 ? "" : "s"} to generate.</p>}
          {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        </div>
      </aside>
    </div>
  )
}

/* ---------------- Script ---------------- */

const WPM = 140 // gemiddeld spreektempo voor een pitch

function speakingTime(script: string) {
  const words = script.replace(/[#*-]/g, " ").split(/\s+/).filter(Boolean).length
  const seconds = Math.round((words / WPM) * 60)
  return { words, seconds, label: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` }
}

export function ScriptTab({ pitch, goToCanvas }: { pitch: Pitch; goToCanvas: () => void }) {
  const [versionId, setVersionId] = useState<string | undefined>(pitch.versions[0]?.id)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const version = pitch.versions.find((v) => v.id === versionId) ?? pitch.versions[0]

  if (!version) {
    return (
      <div className="rounded-xl border border-dashed border-line p-12 text-center">
        <p className="text-muted">No script yet. Complete the canvas and generate one.</p>
        <button onClick={goToCanvas} className="btn-primary mt-4">
          Go to canvas
        </button>
      </div>
    )
  }

  const time = speakingTime(editing ? draft : version.script)
  const scriptNotes = pitch.feedback.filter((f) => f.section === "script")

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_260px]">
      <div>
        {scriptNotes.map((n) => (
          <FeedbackNote key={n.id} note={n} className="mb-4" />
        ))}
        {editing ? (
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={28} className="field font-mono text-sm" />
        ) : (
          <article className="rounded-xl border border-line p-6 sm:p-8">
            <PitchMarkdown text={version.script} />
          </article>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-xl border border-line p-5">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Clock className="h-4 w-4" /> Speaking time
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">~{time.label}</p>
          <p className="mt-1 text-xs text-muted">
            {time.words} words at a normal speaking pace ({WPM} wpm).
          </p>
        </div>

        <div className="rounded-xl border border-line p-5">
          {editing ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (draft.trim()) store.addVersion(pitch.id, draft.trim(), "edit")
                  setVersionId(undefined)
                  setEditing(false)
                }}
                className="btn-primary flex-1"
              >
                Save version
              </button>
              <button onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setDraft(version.script)
                setEditing(true)
              }}
              className="btn-secondary w-full"
            >
              <Pencil className="h-4 w-4" /> Edit script
            </button>
          )}

          <p className="mt-5 text-sm font-medium">Versions</p>
          <ul className="mt-2 space-y-1">
            {pitch.versions.map((v, i) => (
              <li key={v.id}>
                <button
                  onClick={() => {
                    setVersionId(v.id)
                    setEditing(false)
                  }}
                  className={`w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm ${
                    v.id === version.id ? "bg-subtle font-medium" : "text-muted hover:text-fg"
                  }`}
                >
                  v{pitch.versions.length - i} · {v.source === "ai" ? "AI" : "Edited"} · {formatDate(v.createdAt)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}

/* ---------------- Practice (teleprompter) ---------------- */

const SPEED_KEY = "teleprompter-speed"
const MIN_SPEED = 0.5
const MAX_SPEED = 4

export function PracticeTab({ pitch, goToCanvas }: { pitch: Pitch; goToCanvas?: () => void }) {
  // Komt de gebruiker via "Record pitch": direct naar de opnameknop
  useEffect(() => {
    if (window.location.hash === "#record") setTimeout(() => document.getElementById("record")?.scrollIntoView({ behavior: "smooth", block: "center" }), 300)
  }, [])
  const script = pitch.versions[0]?.script
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [size, setSize] = useState(28)
  const [speed, setSpeedState] = useState(1)
  const [progress, setProgress] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)
  const speedRef = useRef(1)
  const posRef = useRef(0)
  const durationRef = useRef(Math.max(30, script ? speakingTime(script).seconds : 60))
  durationRef.current = Math.max(30, script ? speakingTime(script).seconds : 60)

  // Gekozen snelheid onthouden (alleen in deze browser)
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(SPEED_KEY))
      if (saved >= MIN_SPEED && saved <= MAX_SPEED) setSpeed(saved)
    } catch {}
  }, [])

  function setSpeed(value: number) {
    const v = Math.round(Math.min(MAX_SPEED, Math.max(MIN_SPEED, value)) * 4) / 4
    speedRef.current = v
    setSpeedState(v)
    try {
      localStorage.setItem(SPEED_KEY, String(v))
    } catch {}
  }

  useEffect(() => {
    if (!running) return
    const box = boxRef.current
    if (box) posRef.current = box.scrollTop
    let last = performance.now()
    let frame: number
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setElapsed((e) => e + dt)
      if (box) {
        // Zelf gescrold tijdens het lezen? Dan vanaf daar verder
        if (Math.abs(box.scrollTop - posRef.current) > 4) posRef.current = box.scrollTop
        // Snelheid 1× = normaal spreektempo voor deze tekst
        const max = box.scrollHeight - box.clientHeight
        const pxPerSecond = max / durationRef.current
        posRef.current = Math.min(max, posRef.current + pxPerSecond * speedRef.current * dt)
        box.scrollTop = posRef.current
        setProgress(max > 0 ? posRef.current / max : 0)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])

  // Sneltoetsen: spatie = start/pauze, pijl omhoog/omlaag = sneller/langzamer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return
      if (e.key === " ") {
        e.preventDefault()
        setRunning((r) => !r)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSpeed(speedRef.current + 0.25)
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setSpeed(speedRef.current - 0.25)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  if (!script)
    return (
      <div>
        <div className="rounded-2xl border border-dashed border-line p-8 text-center">
          <p className="font-medium">Your pitch needs a script first</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Answer the questions of the Pitch Canvas and we write your script. Then you can practise it with the teleprompter and record your video.
          </p>
          {goToCanvas && (
            <button onClick={goToCanvas} className="btn-primary mt-5">
              Answer the questions
            </button>
          )}
        </div>
        <VideoLinkPanel pitch={pitch} />
      </div>
    )
  const duration = Math.max(30, speakingTime(script).seconds) // 1× = normaal spreektempo

  const fmt = (s: number) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, "0")}`
  const finishesAt = duration / speed

  const reset = () => {
    setRunning(false)
    setElapsed(0)
    posRef.current = 0
    setProgress(0)
    if (boxRef.current) boxRef.current.scrollTop = 0
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-5xl font-semibold tabular-nums">{fmt(elapsed)}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setRunning(!running)} className="btn-primary">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : elapsed ? "Resume" : "Start"}
          </button>
          <button onClick={reset} className="btn-secondary" aria-label="Reset">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="speed" className="text-sm font-medium">
              Scroll speed <span className="tabular-nums">{speed.toFixed(2).replace(/0$/, "")}×</span>
            </label>
            <span className="text-xs text-muted tabular-nums">
              Full text in ~{fmt(finishesAt)}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-xs text-muted">Slower</span>
            <input
              id="speed"
              type="range"
              min={MIN_SPEED}
              max={MAX_SPEED}
              step={0.25}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer accent-fg"
            />
            <span className="text-xs text-muted">Faster</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:border-l sm:border-line sm:pl-4">
          <span className="text-sm text-muted">Text</span>
          <button onClick={() => setSize((s) => Math.max(18, s - 4))} className="btn-secondary px-3" aria-label="Smaller text">
            <Minus className="h-4 w-4" />
          </button>
          <button onClick={() => setSize((s) => Math.min(48, s + 4))} className="btn-secondary px-3" aria-label="Larger text">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-subtle">
        <div className="h-full bg-fg" style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>

      <div id="record" className="mt-4 scroll-mt-24">
        <VideoRecorder script={script} duration={duration} speed={speed} onSpeedChange={setSpeed} />
      </div>

      <div
        ref={boxRef}
        className="mt-6 h-[60vh] overflow-y-auto rounded-xl border border-line px-6 py-[25vh] leading-snug sm:px-12"
        style={{ fontSize: size }}
      >
        {script.split("\n").map((line, i) => {
          const t = line.trim()
          if (!t) return <div key={i} className="h-[0.6em]" />
          if (t.startsWith("#"))
            return (
              <p key={i} className="mt-[0.8em] text-[0.5em] font-medium uppercase tracking-widest text-muted">
                {t.replace(/^#+\s*/, "")}
              </p>
            )
          return <p key={i}>{t.replace(/^[-*]\s+/, "").replace(/\*+/g, "")}</p>
        })}
      </div>
      <p className="mt-3 text-sm text-muted">
        At 1.0× the text scrolls at a normal speaking pace. Tip: <kbd className="rounded border border-line px-1">Space</kbd> start/pause,{" "}
        <kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> faster/slower.
        You can also scroll by hand while it runs.
      </p>

      <VideoLinkPanel pitch={pitch} />
    </div>
  )
}

/** Link naar de pitchvideo (YouTube, Vimeo of Loom), zichtbaar voor de coach en accelerators. */
function VideoLinkPanel({ pitch }: { pitch: Pitch }) {
  const [url, setUrl] = useState(pitch.videoUrl ?? "")
  const [error, setError] = useState<string | null>(null)
  const changed = url.trim() !== (pitch.videoUrl ?? "")

  function save() {
    const v = url.trim()
    if (v && !/^https:\/\//i.test(v)) return setError("Paste the full link, starting with https://")
    setError(null)
    store.update(pitch.id, { videoUrl: v || undefined })
  }

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="text-xl font-semibold tracking-tight">Your video pitch</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Upload your video to YouTube as <span className="font-medium text-fg">Unlisted</span> (or use Vimeo or Loom) and
        paste the link here. {"The coach and accelerators can then watch it with your pitch."}
      </p>
      <div className="mt-4 flex max-w-2xl flex-wrap gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://youtu.be/…"
          inputMode="url"
          className="field min-w-0 flex-1"
          aria-label="Video link"
        />
        <button onClick={save} disabled={!changed} className="btn-primary">
          Save link
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      {pitch.videoUrl && (
        <div className="mt-6 max-w-2xl">
          <VideoEmbed url={pitch.videoUrl} />
        </div>
      )}
    </section>
  )
}

/* ---------------- Feedback & review ---------------- */

export function FeedbackTab({ pitch }: { pitch: Pitch }) {
  const sectionLabel = (key: string) =>
    canvasFields.find((f) => f.key === key)?.label ?? (key === "script" ? "Script" : "General")
  const days = pitch.pitchDate ? daysUntil(pitch.pitchDate) : null

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
      <div>
        <h2 className="font-semibold">Feedback from your coach</h2>
        {pitch.feedback.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No feedback yet. Request a review to get personal feedback from Martina.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pitch.feedback.map((n) => (
              <li key={n.id}>
                <FeedbackNote note={n} label={sectionLabel(n.section)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="space-y-4">
        <CoachCard compact pitchId={pitch.id} />
        <div className="rounded-xl border border-line p-5">
          <p className="font-medium">Pitch review</p>
          {pitch.status === "in_review" ? (
            <p className="mt-2 text-sm text-muted">Martina is reviewing your pitch. You&apos;ll see her feedback here.</p>
          ) : pitch.status === "investment_ready" ? (
            <p className="mt-2 text-sm text-muted">
              Your pitch is marked <strong className="text-fg">ready to apply</strong>. Time to apply to a programme!
            </p>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted">
                Personal written feedback on every block of your canvas and your script.
              </p>
              <p className="mt-3 text-2xl font-semibold">€149</p>
              <button
                onClick={() => store.requestReview(pitch.id)}
                disabled={!pitch.versions.length}
                className="btn-primary mt-4 w-full"
              >
                <Send className="h-4 w-4" /> {pitch.status === "feedback" ? "Request re-review" : "Request review"}
              </button>
              <p className="mt-2 text-xs text-muted">
                {pitch.versions.length ? "Prototype: no payment yet." : "Generate a script first."}
              </p>
            </>
          )}
        </div>

        <div className="rounded-xl border border-line p-5">
          <label htmlFor="pitchDate" className="flex items-center gap-2 font-medium">
            <CalendarDays className="h-4 w-4" /> When do you pitch?
          </label>
          <input
            id="pitchDate"
            type="date"
            value={pitch.pitchDate ?? ""}
            onChange={(e) => store.update(pitch.id, { pitchDate: e.target.value || null })}
            className="field mt-3"
          />
          {days !== null && days >= 0 && (
            <p className="mt-2 text-sm text-muted">
              {days === 0 ? "Today — good luck!" : `${days} days to go.`} We&apos;ll remind you a week before.
            </p>
          )}
        </div>
      </aside>
    </div>
  )
}
