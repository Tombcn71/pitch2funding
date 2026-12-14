"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy, Download, Maximize2, Mic, Square, X } from "lucide-react"
import { pickBest } from "@/lib/speech"

/* Minimale typen voor de Web Speech API (Chrome, Edge, Safari). */
type Result = { isFinal: boolean; length: number; [i: number]: { transcript: string } }
type RecEvent = { resultIndex: number; results: ArrayLike<Result> }
type Rec = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  onresult: ((e: RecEvent) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error?: string }) => void) | null
}
const makeRec = (): Rec | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition
  return C ? new C() : null
}

const LANGS = [
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "es-ES", label: "Español" },
  { code: "nl-NL", label: "Nederlands" },
]

/** Pitch live: je woorden groot op het scherm, als ondertiteling. Voor je echte pitch of om te oefenen. */
export default function PitchLive() {
  const router = useRouter()
  const [supported, setSupported] = useState(true)
  const [lang, setLang] = useState("en-US")
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [final, setFinal] = useState("")
  const [interim, setInterim] = useState("")
  const [size, setSize] = useState(48)
  const [problem, setProblem] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const recRef = useRef<Rec | null>(null)
  const wantRef = useRef(false)
  const finalRef = useRef("") // wat er al definitief staat, om dubbele zinnen te herkennen
  const boxRef = useRef<HTMLDivElement>(null)
  const lockRef = useRef<{ release: () => Promise<void> } | null>(null)

  useEffect(() => {
    setSupported(!!makeRec())
    setSize(window.innerWidth < 640 ? 30 : window.innerWidth < 1100 ? 44 : 64)
  }, [])

  // Onderaan blijven: de nieuwste woorden staan altijd in beeld
  useEffect(() => {
    const box = boxRef.current
    if (box) box.scrollTop = box.scrollHeight
  }, [final, interim, size])

  const begin = useCallback(() => {
    const rec = makeRec()
    if (!rec) return
    rec.lang = lang
    // Telefoons werken stabieler per zin; daarna starten we zelf opnieuw
    rec.continuous = !/android|iphone|ipad/i.test(navigator.userAgent)
    rec.interimResults = true
    rec.maxAlternatives = 5 // meerdere gokjes: we kiezen het gokje met onze woorden
    rec.onresult = (e) => {
      let live = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        const text = pickBest(Array.from({ length: r.length }, (_, k) => r[k].transcript)).trim()
        if (!text) continue
        const have = finalRef.current.trimEnd().toLowerCase()
        const already = have.endsWith(text.toLowerCase())
        if (r.isFinal) {
          // Dezelfde zin nog een keer (herstart of dubbele melding): overslaan
          if (!already) {
            finalRef.current += text + " "
            setFinal(finalRef.current)
          }
        } else if (!already) {
          live += (live ? " " : "") + text
        }
      }
      setInterim(live ? " " + live : "")
    }
    // De browser stopt zo nu en dan zelf (stilte, netwerk): gewoon doorgaan zolang jij niet stopt
    rec.onend = () => {
      setInterim("")
      if (wantRef.current) setTimeout(() => wantRef.current && begin(), 150)
    }
    rec.onerror = (e) => {
      const code = e?.error ?? "unknown"
      if (code === "no-speech" || code === "aborted") return
      wantRef.current = false
      setRunning(false)
      setProblem(
        code === "not-allowed" || code === "service-not-allowed"
          ? "Microphone access is blocked. Allow it in your browser settings."
          : `Speech recognition stopped (${code}). Check your internet connection and try again.`,
      )
    }
    recRef.current = rec
    try {
      rec.start()
    } catch {}
  }, [lang])

  async function start() {
    setProblem(null)
    setDone(false)
    finalRef.current = ""
    setFinal("")
    wantRef.current = true
    setRunning(true)
    begin()
    try {
      const nav = navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }
      lockRef.current = (await nav.wakeLock?.request("screen")) ?? null // scherm niet laten uitgaan
    } catch {}
  }

  function stop() {
    wantRef.current = false
    recRef.current?.stop()
    setRunning(false)
    setInterim("")
    void lockRef.current?.release()
    if (final.trim()) setDone(true)
  }

  function leave() {
    wantRef.current = false
    recRef.current?.stop()
    void lockRef.current?.release()
    router.push("/space")
  }

  useEffect(() => () => {
    wantRef.current = false
    recRef.current?.stop()
  }, [])

  const fullscreen = () => void document.documentElement.requestFullscreen?.().catch(() => {})
  const download = () => {
    const url = URL.createObjectURL(new Blob([final.trim()], { type: "text/plain" }))
    const a = Object.assign(document.createElement("a"), { href: url, download: "my-pitch.txt" })
    a.click()
    URL.revokeObjectURL(url)
  }
  const idle = !running && !final && !interim

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      {/* Bovenbalk */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <button onClick={leave} aria-label="Close" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
          <X className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={running}
            aria-label="Language"
            className="cursor-pointer rounded-full border border-white/20 bg-black px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button onClick={() => setSize((s) => Math.max(20, s - 6))} aria-label="Smaller text" className="h-10 w-10 cursor-pointer rounded-full text-sm text-white/70 hover:bg-white/10">
            A
          </button>
          <button onClick={() => setSize((s) => Math.min(140, s + 8))} aria-label="Larger text" className="h-10 w-10 cursor-pointer rounded-full text-xl text-white/70 hover:bg-white/10">
            A
          </button>
          <button onClick={fullscreen} aria-label="Full screen" className="hidden h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/10 sm:flex">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Ondertitels */}
      <div className="relative min-h-0 flex-1">
        {idle || !supported ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Pitch live</h1>
            <p className="mt-4 max-w-md text-white/70">
              {supported
                ? "Everything you say appears on the screen as live subtitles. Put this screen where your audience can see it, and start talking."
                : "Live subtitles need Chrome, Edge or Safari. Open this page in one of those browsers."}
            </p>
          </div>
        ) : (
          <div ref={boxRef} className="h-full overflow-y-auto px-6 pb-8 sm:px-12 [mask-image:linear-gradient(to_bottom,transparent,black_18%)]">
            <p className="flex min-h-full flex-col justify-end font-semibold leading-[1.2]" style={{ fontSize: size }}>
              <span>
                {final}
                <span className="text-white/55">{interim}</span>
              </span>
            </p>
          </div>
        )}
      </div>

      {problem && <p className="px-6 pb-2 text-center text-sm text-red-300">{problem}</p>}

      {/* Onderbalk */}
      <div className="flex items-center justify-center gap-3 px-4 pb-6">
        {done ? (
          <>
            <button
              onClick={() => {
                void navigator.clipboard.writeText(final.trim())
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
              className="btn-secondary rounded-full !border-white/20 !bg-transparent !text-white hover:!bg-white/10"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy text"}
            </button>
            <button onClick={download} className="btn-secondary rounded-full !border-white/20 !bg-transparent !text-white hover:!bg-white/10">
              <Download className="h-4 w-4" /> Download
            </button>
            <button onClick={() => void start()} className="btn-primary rounded-full px-6 py-3">
              <Mic className="h-4 w-4" /> Again
            </button>
          </>
        ) : running ? (
          <button onClick={stop} className="btn-primary rounded-full px-8 py-4 text-base" aria-label="Stop">
            <Square className="h-4 w-4 fill-current" /> Stop
          </button>
        ) : (
          supported && (
            <button onClick={() => void start()} className="btn-primary rounded-full px-8 py-4 text-base">
              <Mic className="h-5 w-5" /> Start talking
            </button>
          )
        )}
      </div>
    </div>
  )
}
