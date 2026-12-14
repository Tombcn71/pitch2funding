"use client"

import { useEffect, useRef, useState } from "react"
import { Mic } from "lucide-react"
import { VoiceWave } from "./voice-wave"

/** Tekst die woord voor woord verschijnt en daarna opnieuw begint. */
function useTyping(texts: string[], speed = 170, hold = 2200) {
  const [shown, setShown] = useState("")
  const [typing, setTyping] = useState(true)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(texts[0])
      setTyping(false)
      return
    }
    let n = 0
    let w = 0
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      const words = texts[n].split(" ")
      w++
      setShown(words.slice(0, w).join(" "))
      if (w < words.length) {
        setTyping(true)
        timer = setTimeout(tick, speed)
      } else {
        setTyping(false)
        timer = setTimeout(() => {
          n = (n + 1) % texts.length
          w = 0
          setShown("")
          tick()
        }, hold)
      }
    }
    tick()
    return () => clearTimeout(timer)
  }, [texts, speed, hold])
  return { shown, typing }
}

const problems = [
  "Small shops lose customers because delivery costs up to nine euros per order.",
  "Farmers lose a quarter of their harvest to plant disease they see too late.",
]

/** 1. Voice to pitch: je praat, de tekst verschijnt in het vak. */
export function VoiceDemo() {
  const { shown, typing } = useTyping(problems)
  const heardAt = useRef(0)
  useEffect(() => {
    const t = setInterval(() => {
      if (typing) heardAt.current = performance.now()
    }, 150)
    return () => clearInterval(t)
  }, [typing])
  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-[0_30px_70px_-40px_rgba(17,24,39,0.35)] sm:p-6">
      <p className="text-sm font-medium">
        <span className="mr-3 text-muted">02</span>Pain (+ Gain)
      </p>
      <div className="relative mt-3 h-44 rounded-2xl border border-[#d1d5db] p-4 pt-14 sm:h-48">
        <div className="absolute top-4 right-4 left-4">
          <VoiceWave active heardAt={heardAt} />
        </div>
        <p className="text-[15px] leading-relaxed">{shown}</p>
        <span className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-fg">
          <Mic className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted">Question 2 of 10: What problem are you solving for your customers? Just answer, keep it short.</p>
    </div>
  )
}

const script = [
  "Meet Carmen.",
  "She runs a small flower shop in Valencia.",
  "Last week she lost a customer,",
  "because delivering one bouquet",
  "would have cost her nine euros.",
  "That is the reality for",
  "180,000 shops in Spain.",
  "We deliver by electric cargo bike.",
]

/** 2. Opnemen: de tekst staat vlak onder de camera. */
export function RecordDemo() {
  return (
    <div className="rounded-3xl border border-line bg-card p-3 shadow-[0_30px_70px_-40px_rgba(17,24,39,0.35)]">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex justify-center pt-3">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-900 ring-4 ring-zinc-200" aria-hidden />
        </div>
        <p className="mt-1 text-center text-[11px] font-medium uppercase tracking-widest text-zinc-500">Look into the lens</p>
        <div className="relative mx-auto h-64 max-w-xs overflow-hidden text-center sm:h-72">
          <div className="animate-[teleprompter_18s_linear_infinite] pt-6 text-[26px] leading-tight font-semibold text-zinc-900 sm:text-3xl">
            {[...script, ...script].map((line, i) => (
              <p key={i} className="py-2">
                {line}
              </p>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
        </div>
        <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> REC
        </span>
      </div>
    </div>
  )
}

const spoken = [
  "Good morning. We help small shops deliver with electric cargo bikes.",
  "In Valencia we already work with one hundred and forty shops.",
]

/** Spreker (gestileerd) die voor het scherm staat. */
function Speaker({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 220" className={className} aria-hidden>
      {/* benen */}
      <path d="M44 150h14l2 62H40z M62 150h14l4 62H62z" fill="#64748b" />
      <path d="M38 210h24v6H38z M62 210h24v6H62z" fill="#334155" />
      {/* jasje */}
      <path d="M32 84c0-11 9-19 20-19h16c11 0 20 8 20 19l-3 70H35z" fill="#1a73e8" />
      <path d="M52 65h16l-8 22z" fill="#fff" opacity="0.9" />
      {/* arm met microfoon */}
      <path d="M88 86c10 6 14 18 8 30l-8 4-4-8 4-8c-3-6-5-9-8-12z" fill="#1a73e8" />
      <rect x="93" y="104" width="5" height="16" rx="2.5" fill="#e5e7eb" />
      {/* andere arm */}
      <path d="M32 86c-8 8-10 26-6 44l9 3 2-10c-1-10 0-18 6-26z" fill="#1558b0" />
      {/* hoofd */}
      <rect x="53" y="52" width="14" height="14" rx="5" fill="#f1c9a5" />
      <circle cx="60" cy="40" r="19" fill="#f1c9a5" />
      <path d="M41 38c1-14 11-22 22-20 10 1 17 9 16 20-4-8-11-12-20-11-8 0-14 4-18 11z" fill="#111827" />
    </svg>
  )
}

/** 3. Pitch live: een spreker staat in een zaal, met het scherm met ondertitels achter zich. */
export function LiveDemo() {
  const { shown } = useTyping(spoken, 190, 2600)
  const words = shown.split(" ")
  const tail = words.slice(-2).join(" ")
  const head = words.slice(0, -2).join(" ")
  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-zinc-50 to-zinc-200 px-4 pt-6 pb-16 sm:px-8 sm:pt-8 sm:pb-20">
      {/* Het scherm tegen de muur */}
      <div className="rounded-2xl bg-zinc-900 p-2 shadow-[0_20px_40px_-20px_rgba(17,24,39,0.6)]">
        <div className="relative flex aspect-video flex-col justify-center overflow-hidden rounded-xl bg-black pr-5 pl-[34%] sm:pr-8">
          <span className="absolute top-3 right-4 rounded-full border border-white/20 px-3 py-1 text-[11px] text-white/70">English</span>
          <p className="text-[17px] leading-tight font-semibold text-white sm:text-[28px]">
            {head} <span className="text-white/55">{tail}</span>
          </p>
        </div>
      </div>
      {/* De vloer */}
      <div className="absolute inset-x-0 bottom-0 h-14 bg-zinc-300/70 sm:h-[4.5rem]" aria-hidden />
      {/* De spreker, ervoor */}
      <Speaker className="absolute bottom-1.5 left-[8%] h-[74%] drop-shadow-[0_14px_16px_rgba(0,0,0,0.3)] sm:bottom-2" />
    </div>
  )
}
