"use client"

import { useEffect, useRef, useState } from "react"
import { Download, Minus, Plus, RotateCcw, Square, Video, X } from "lucide-react"

type Phase = "off" | "ready" | "countdown" | "recording" | "done"

const MIN_SPEED = 0.5
const MAX_SPEED = 4

/** Beste formaat dat deze browser kan opnemen (Safari: mp4, Chrome/Firefox: webm). */
function pickMime() {
  const options = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]
  return options.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? ""
}

/**
 * Video opnemen met de teleprompter. Opent een opnamescherm waarin de tekst in een smalle kolom
 * bovenaan staat, vlak onder de camera — zo kijk je bijna in de lens.
 * De opname blijft in de browser; je downloadt hem en zet hem daarna op YouTube (of Vimeo/Loom).
 */
export function VideoRecorder({
  script,
  duration,
  speed,
  onSpeedChange,
}: {
  script: string
  duration: number // seconden voor de hele tekst bij 1×
  speed: number
  onSpeedChange: (v: number) => void
}) {
  const [phase, setPhase] = useState<Phase>("off")
  const [error, setError] = useState<string | null>(null)
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const mimeRef = useRef("")

  // Pas na het laden bepalen (anders verschilt de server-versie van de browser-versie)
  const [supported, setSupported] = useState(false)
  useEffect(() => setSupported(!!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined"), [])

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }
  useEffect(() => () => stopCamera(), [])
  useEffect(
    () => () => {
      if (recordingUrl) URL.revokeObjectURL(recordingUrl)
    },
    [recordingUrl],
  )

  async function openStudio() {
    setError(null)
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      })
      setRecordingUrl(null)
      setPhase("ready")
    } catch {
      setError("We couldn't open your camera. Check that you allowed camera and microphone access.")
    }
  }

  function closeStudio() {
    if (phase === "recording") recorderRef.current?.stop()
    stopCamera()
    if (phase !== "recording") setPhase(recordingUrl ? "done" : "off")
  }

  function startRecording() {
    const stream = streamRef.current
    if (!stream) return
    mimeRef.current = pickMime()
    const rec = new MediaRecorder(stream, mimeRef.current ? { mimeType: mimeRef.current } : undefined)
    chunksRef.current = []
    rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data)
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeRef.current || "video/webm" })
      setRecordingUrl(URL.createObjectURL(blob))
      setPhase("done")
      stopCamera()
    }
    recorderRef.current = rec
    rec.start(1000)
    setPhase("recording")
  }

  const ext = mimeRef.current.includes("mp4") ? "mp4" : "webm"
  if (!supported) return null

  return (
    <>
      <div className="rounded-xl border border-line bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Record your video pitch</p>
            <p className="text-xs text-muted">
              The text appears right under your camera, so you look into the lens while you read.
            </p>
          </div>
          {phase === "done" && recordingUrl ? (
            <div className="flex gap-2">
              <button onClick={openStudio} className="btn-secondary">
                <RotateCcw className="h-4 w-4" /> Record again
              </button>
              <a href={recordingUrl} download={`pitch-video.${ext}`} className="btn-primary">
                <Download className="h-4 w-4" /> Download
              </a>
            </div>
          ) : (
            <button onClick={openStudio} className="btn-primary">
              <Video className="h-4 w-4" /> Record video
            </button>
          )}
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        {phase === "done" && recordingUrl && (
          <>
            <video src={recordingUrl} controls playsInline className="mt-4 aspect-video w-full max-w-sm rounded-lg bg-black" />
            <p className="mt-3 text-sm text-muted">
              Happy with it? Download it, upload it to YouTube as <span className="font-medium text-fg">Unlisted</span> and
              paste the link below — then the coach and accelerators can watch it.
            </p>
          </>
        )}
      </div>

      {(phase === "ready" || phase === "countdown" || phase === "recording") && streamRef.current && (
        <RecordingStudio
          stream={streamRef.current}
          script={script}
          duration={duration}
          speed={speed}
          onSpeedChange={onSpeedChange}
          phase={phase}
          onCountdown={() => setPhase("countdown")}
          onCountdownDone={startRecording}
          onStop={() => recorderRef.current?.stop()}
          onClose={closeStudio}
        />
      )}
    </>
  )
}

/** Opnamescherm over de hele pagina: tekst bovenaan onder de camera, jezelf rechtsonder, bediening onderin. */
function RecordingStudio({
  stream,
  script,
  duration,
  speed,
  onSpeedChange,
  phase,
  onCountdown,
  onCountdownDone,
  onStop,
  onClose,
}: {
  stream: MediaStream
  script: string
  duration: number
  speed: number
  onSpeedChange: (v: number) => void
  phase: Phase
  onCountdown: () => void
  onCountdownDone: () => void
  onStop: () => void
  onClose: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const speedRef = useRef(speed)
  speedRef.current = speed
  const [font, setFont] = useState(34)
  const [count, setCount] = useState(3)
  const [seconds, setSeconds] = useState(0)
  const doneRef = useRef(onCountdownDone)
  doneRef.current = onCountdownDone

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream
  }, [stream])

  // Pagina erachter niet laten scrollen; Escape sluit (niet tijdens opnemen)
  useEffect(() => {
    document.body.style.overflow = "hidden"
    const esc = (e: KeyboardEvent) => e.key === "Escape" && phase !== "recording" && onClose()
    document.addEventListener("keydown", esc)
    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", esc)
    }
  }, [phase, onClose])

  // Aftellen 3-2-1
  useEffect(() => {
    if (phase !== "countdown") return
    setCount(3)
    if (boxRef.current) boxRef.current.scrollTop = 0
    const t = setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          clearInterval(t)
          setTimeout(() => doneRef.current(), 0)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase])

  // Tekst laten lopen + timer tijdens opnemen
  useEffect(() => {
    if (phase !== "recording") return
    setSeconds(0)
    const box = boxRef.current
    let pos = box?.scrollTop ?? 0
    let last = performance.now()
    let frame: number
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      if (box) {
        if (Math.abs(box.scrollTop - pos) > 4) pos = box.scrollTop // zelf gescrold
        const max = box.scrollHeight - box.clientHeight
        pos = Math.min(max, pos + (max / Math.max(30, duration)) * speedRef.current * dt)
        box.scrollTop = pos
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(timer)
    }
  }, [phase, duration])

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
  const setSpeed = (v: number) => onSpeedChange(Math.round(Math.min(MAX_SPEED, Math.max(MIN_SPEED, v)) * 4) / 4)
  const pill = "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#FFFFFF] text-[#111827]" role="dialog" aria-label="Recording studio">
      {/* Tekst: smalle kolom bovenaan, vlak onder de camera */}
      <div className="relative mx-auto w-full max-w-xs px-4 sm:max-w-sm">
        <p className="pt-3 text-center text-[11px] font-medium uppercase tracking-widest text-[#5F6368]">
          Your camera is right above this text
        </p>
        <div
          ref={boxRef}
          className="relative mt-2 h-[42vh] overflow-hidden pb-[30vh] text-center leading-[1.25] font-semibold [overflow-wrap:anywhere]"
          style={{ fontSize: font }}
        >
          {script.split("\n").map((line, i) => {
            const t = line.trim()
            if (!t) return <div key={i} className="h-[0.5em]" />
            if (t.startsWith("#"))
              return (
                <p key={i} className="mt-[0.9em] text-[0.38em] font-medium uppercase tracking-widest text-[#5F6368]">
                  {t.replace(/^#+\s*/, "")}
                </p>
              )
            return <p key={i}>{t.replace(/^[-*]\s+/, "").replace(/\*+/g, "")}</p>
          })}
        </div>
        {/* Boven- en onderkant zacht laten verdwijnen */}
        <div className="pointer-events-none absolute inset-x-0 top-8 h-10 bg-gradient-to-b from-[#FFFFFF] to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FFFFFF] to-transparent" />
      </div>

      {/* Aftellen */}
      {phase === "countdown" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-[9rem] font-semibold tabular-nums text-[#1A73E8]">{count}</span>
        </div>
      )}

      {/* Jijzelf, klein rechtsonder */}
      <div className="absolute right-4 bottom-28 w-40 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-black shadow-lg sm:right-6 sm:w-56">
        <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full -scale-x-100 object-cover" />
        {phase === "recording" && (
          <span className="absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> {fmt(seconds)}
          </span>
        )}
      </div>

      {/* Bediening */}
      <div className="mt-auto flex justify-center pb-6">
        <div className="flex items-center gap-2 rounded-full bg-[#111827] px-3 py-2 shadow-xl">
          <button onClick={onClose} disabled={phase === "recording"} className={`${pill} disabled:opacity-30`} aria-label="Close">
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center text-white" title="Scroll speed">
            <button onClick={() => setSpeed(speed - 0.25)} className={pill} aria-label="Slower">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-12 text-center text-sm tabular-nums">{speed.toFixed(2).replace(/0$/, "")}×</span>
            <button onClick={() => setSpeed(speed + 0.25)} className={pill} aria-label="Faster">
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Grote opnameknop */}
          {phase === "recording" ? (
            <button
              onClick={onStop}
              className="mx-1 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white ring-4 ring-red-600/30"
              aria-label="Stop recording"
            >
              <Square className="h-5 w-5 fill-current" />
            </button>
          ) : (
            <button
              onClick={onCountdown}
              disabled={phase === "countdown"}
              className="mx-1 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-white ring-4 ring-white/20 disabled:opacity-50"
              aria-label="Start recording"
            >
              <span className="h-10 w-10 rounded-full bg-red-600" />
            </button>
          )}

          <div className="flex items-center text-white" title="Text size">
            <button onClick={() => setFont((f) => Math.max(22, f - 4))} className={pill} aria-label="Smaller text">
              <span className="text-xs font-semibold">A</span>
            </button>
            <button onClick={() => setFont((f) => Math.min(56, f + 4))} className={pill} aria-label="Larger text">
              <span className="text-lg font-semibold">A</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
