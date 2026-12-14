"use client"

import { useEffect, useRef, useState, type TextareaHTMLAttributes } from "react"
import { Mic, Square } from "lucide-react"
import { VoiceWave } from "./voice-wave"
import { pickBest } from "@/lib/speech"

/* Minimale typen voor de Web Speech API (zit in Chrome, Edge en Safari; niet in Firefox). */
type RecognitionResult = { isFinal: boolean; length: number; [i: number]: { transcript: string } }
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> }
type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  onresult: ((e: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error?: string }) => void) | null
}

function createRecognition(): Recognition | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  return Ctor ? new Ctor() : null
}

/** Er luistert er altijd maar één tegelijk. */
let active: Recognition | null = null

type Props = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
}

/** Tekstvak met microfoonknop: inspreken in plaats van typen. */
export function VoiceTextarea({ value, onValueChange, className = "", ...rest }: Props) {
  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const recRef = useRef<Recognition | null>(null)
  const heardAt = useRef(0)
  const [problem, setProblem] = useState<string | null>(null)
  const onChangeRef = useRef(onValueChange)
  onChangeRef.current = onValueChange

  useEffect(() => {
    setSupported(!!createRecognition())
    return () => recRef.current?.stop()
  }, [])

  function start() {
    const rec = createRecognition()
    if (!rec) return
    active?.stop()
    active = rec
    recRef.current = rec
    rec.lang = navigator.language || "en-US"
    rec.continuous = true
    rec.interimResults = true
    rec.maxAlternatives = 5 // meerdere gokjes: we kiezen het gokje met onze woorden

    // Ingesproken tekst komt achter wat er al staat
    const base = value.trim() ? value.trimEnd() + " " : ""
    let finalText = ""
    rec.onresult = (e) => {
      heardAt.current = performance.now()
      let interim = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        const heard = pickBest(Array.from({ length: r.length }, (_, k) => r[k].transcript))
        if (r.isFinal) finalText += (finalText && !/\s$/.test(finalText) && !/^\s/.test(heard) ? " " : "") + heard
        else interim += heard
      }
      onChangeRef.current(base + finalText + interim)
    }
    rec.onend = () => {
      setListening(false)
      if (active === rec) active = null
    }
    rec.onerror = (e) => {
      setListening(false)
      const code = e?.error ?? "unknown"
      if (code === "aborted") return
      setProblem(
        code === "not-allowed" || code === "service-not-allowed"
          ? "Microphone access is blocked. Allow it in your browser settings."
          : code === "no-speech"
            ? "We didn't hear anything. Tap the microphone and try again."
            : `Speech recognition stopped (${code}). Please try again.`,
      )
    }
    setProblem(null)
    rec.start()
    setListening(true)
  }

  return (
    <div className="relative">
      <textarea
        {...rest}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={`${className} rounded-2xl border-[#d1d5db] dark:border-[#3c4043] ${supported ? "pr-16" : ""} ${listening ? "pt-16" : ""}`}
      />
      {listening && (
        <div className="absolute top-3 right-3 left-3">
          <VoiceWave active={listening} heardAt={heardAt} />
        </div>
      )}
      {supported && (
        <button
          type="button"
          onClick={() => (listening ? recRef.current?.stop() : start())}
          aria-label={listening ? "Stop dictation" : "Dictate"}
          title={listening ? "Stop" : "Speak instead of typing"}
          className={`absolute right-2 bottom-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            listening
              ? "border-primary bg-primary text-primary-fg"
              : "border-primary bg-primary text-primary-fg shadow-sm hover:opacity-90 active:opacity-80"
          }`}
        >
          {listening ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-5 w-5" />}
        </button>
      )}
      {problem && <p className="mt-1 text-sm text-danger">{problem}</p>}
    </div>
  )
}
