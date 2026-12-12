"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Minus, Pause, Play, Plus, RotateCcw } from "lucide-react"
import { seedPitches } from "@/lib/demo-data"

const DURATION = 40 // seconden voor de hele demo-tekst bij 1.0×
const MIN_SPEED = 0.5
const MAX_SPEED = 4

/**
 * Het echte teleprompter-scherm (tabblad Practice), verkleind op een telefoon.
 * Speelt vanzelf en begint aan het eind opnieuw. Pause, reset, snelheid en tekstgrootte werken echt.
 */
export function TeleprompterDemo({ heading = true }: { heading?: boolean }) {
  const script = useMemo(() => seedPitches().find((p) => p.id === "greenroute")?.versions[0]?.script ?? "", [])
  const boxRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0) // 0..1
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [font, setFont] = useState(17)
  const progressRef = useRef(0)
  const speedRef = useRef(1)
  speedRef.current = speed

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setRunning(false)
  }, [])

  useEffect(() => {
    if (!running) return
    let frame: number
    let last = performance.now()
    let endPause = 0
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      if (progressRef.current >= 1) {
        // Even stilstaan aan het eind, dan opnieuw
        endPause += dt
        if (endPause > 1.5) {
          endPause = 0
          progressRef.current = 0
        }
      } else {
        progressRef.current = Math.min(1, progressRef.current + (dt * speedRef.current) / DURATION)
      }
      const box = boxRef.current
      if (box) box.scrollTop = progressRef.current * (box.scrollHeight - box.clientHeight)
      setProgress(progressRef.current)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])

  // Tekstgrootte veranderd: positie in de tekst behouden
  useEffect(() => {
    const box = boxRef.current
    if (box) box.scrollTop = progressRef.current * (box.scrollHeight - box.clientHeight)
  }, [font])

  const reset = () => {
    progressRef.current = 0
    setProgress(0)
    if (boxRef.current) boxRef.current.scrollTop = 0
  }

  const elapsed = progress * DURATION
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
  const btn = "inline-flex cursor-pointer items-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"

  return (
    <div className="flex flex-col items-center">
      {heading && (
        <>
          <p className="text-xl font-semibold tracking-tight">Practise with our tools</p>
          <p className="mt-1 text-base text-muted">Your script scrolls while you speak</p>
        </>
      )}

      {/* Telefoon */}
      <div className={`${heading ? "mt-4" : ""} w-[260px] rounded-[2.4rem] border-[7px] border-zinc-900 bg-zinc-900 shadow-xl`}>
        <div className="overflow-hidden rounded-[1.9rem] bg-white p-4 text-left text-zinc-900">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-zinc-200" />

          {/* Timer + knoppen */}
          <div className="flex items-center justify-between">
            <p className="text-3xl font-semibold tabular-nums">{fmt(elapsed)}</p>
            <div className="flex gap-1.5">
              <button onClick={() => setRunning(!running)} className={`${btn} gap-1.5 px-2.5 py-1.5 text-xs font-medium`}>
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Play"}
              </button>
              <button onClick={reset} className={`${btn} px-2 py-1.5`} aria-label="Reset">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Snelheid + tekstgrootte */}
          <div className="mt-3 rounded-lg border border-zinc-200 p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <label htmlFor="demo-speed" className="font-medium">
                Scroll speed <span className="tabular-nums">{speed.toFixed(2).replace(/0$/, "")}×</span>
              </label>
              <span className="flex items-center gap-1 text-zinc-500">
                Text
                <button onClick={() => setFont((f) => Math.max(13, f - 2))} className={`${btn} p-0.5`} aria-label="Smaller text">
                  <Minus className="h-2.5 w-2.5" />
                </button>
                <button onClick={() => setFont((f) => Math.min(25, f + 2))} className={`${btn} p-0.5`} aria-label="Larger text">
                  <Plus className="h-2.5 w-2.5" />
                </button>
              </span>
            </div>
            <input
              id="demo-speed"
              type="range"
              min={MIN_SPEED}
              max={MAX_SPEED}
              step={0.25}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="mt-2 h-1 w-full cursor-pointer accent-zinc-900"
            />
          </div>

          {/* Voortgang */}
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-zinc-900" style={{ width: `${progress * 100}%` }} />
          </div>

          {/* Tekst */}
          <div
            ref={boxRef}
            aria-hidden
            className="mt-3 h-[260px] overflow-hidden rounded-lg border border-zinc-200 px-3 py-[110px] leading-snug"
            style={{ fontSize: font }}
          >
            {script.split("\n").map((line, i) => {
              const t = line.trim()
              if (!t) return <div key={i} className="h-[0.6em]" />
              if (t.startsWith("#"))
                return (
                  <p key={i} className="mt-[0.8em] text-[0.55em] font-medium uppercase tracking-widest text-zinc-500">
                    {t.replace(/^#+\s*/, "")}
                  </p>
                )
              return <p key={i}>{t.replace(/^[-*]\s+/, "").replace(/\*+/g, "")}</p>
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
