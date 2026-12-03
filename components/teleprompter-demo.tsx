"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Minus, Pause, Plus, RotateCcw } from "lucide-react"
import { seedPitches } from "@/lib/demo-data"

const DURATION = 40 // seconden voor de hele demo-tekst
const FONT = 17

/**
 * Het echte teleprompter-scherm (tabblad Practice), verkleind op een telefoon.
 * Speelt vanzelf: de tekst schuift vloeiend omhoog en begint daarna opnieuw.
 */
export function TeleprompterDemo() {
  const script = useMemo(() => seedPitches().find((p) => p.id === "greenroute")?.versions[0]?.script ?? "", [])
  const boxRef = useRef<HTMLDivElement>(null)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame: number
    let start = performance.now()
    const tick = (now: number) => {
      let t = (now - start) / 1000
      // Even pauzeren aan het eind, dan opnieuw
      if (t > DURATION + 1.5) {
        start = now
        t = 0
      }
      const box = boxRef.current
      if (box) box.scrollTop = (Math.min(t, DURATION) / DURATION) * (box.scrollHeight - box.clientHeight)
      setElapsed(Math.min(t, DURATION))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

  return (
    <div className="flex flex-col items-center">
      <p className="text-xl font-semibold tracking-tight">Practise with our tools</p>
      <p className="mt-1 text-base text-muted">Your script scrolls while you speak</p>

      {/* Telefoon */}
      <div className="mt-4 w-[260px] rounded-[2.4rem] border-[7px] border-zinc-900 bg-zinc-900 shadow-xl">
        <div className="overflow-hidden rounded-[1.9rem] bg-white p-4 text-left text-zinc-900">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-zinc-200" />

          {/* Timer + knoppen */}
          <div className="flex items-center justify-between">
            <p className="text-3xl font-semibold tabular-nums">{fmt(elapsed)}</p>
            <div className="flex gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1e3a8a] px-2.5 py-1.5 text-xs font-medium text-white">
                <Pause className="h-3.5 w-3.5" /> Pause
              </span>
              <span className="inline-flex items-center rounded-md border border-zinc-200 px-2 py-1.5">
                <RotateCcw className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Snelheid + tekstgrootte */}
          <div className="mt-3 rounded-lg border border-zinc-200 p-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium">
                Scroll speed <span className="tabular-nums">1.0×</span>
              </span>
              <span className="flex items-center gap-1 text-zinc-500">
                Text
                <span className="rounded border border-zinc-200 p-0.5">
                  <Minus className="h-2.5 w-2.5" />
                </span>
                <span className="rounded border border-zinc-200 p-0.5">
                  <Plus className="h-2.5 w-2.5" />
                </span>
              </span>
            </div>
            <div className="relative mt-2 h-1 rounded-full bg-zinc-200">
              <div className="absolute top-1/2 left-[45%] h-3 w-3 -translate-y-1/2 rounded-full bg-zinc-900" />
            </div>
          </div>

          {/* Voortgang */}
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full bg-zinc-900" style={{ width: `${(elapsed / DURATION) * 100}%` }} />
          </div>

          {/* Tekst */}
          <div
            ref={boxRef}
            aria-hidden
            className="mt-3 h-[260px] overflow-hidden rounded-lg border border-zinc-200 px-3 py-[110px] leading-snug"
            style={{ fontSize: FONT }}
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
