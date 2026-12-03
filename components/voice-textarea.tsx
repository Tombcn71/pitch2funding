"use client"

import { useEffect, useRef, useState, type TextareaHTMLAttributes } from "react"
import { Mic, Square } from "lucide-react"

/* Minimale typen voor de Web Speech API (zit in Chrome, Edge en Safari; niet in Firefox). */
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } }
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> }
type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((e: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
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

    // Ingesproken tekst komt achter wat er al staat
    const base = value.trim() ? value.trimEnd() + " " : ""
    let finalText = ""
    rec.onresult = (e) => {
      let interim = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interim += r[0].transcript
      }
      onChangeRef.current(base + finalText + interim)
    }
    rec.onend = () => {
      setListening(false)
      if (active === rec) active = null
    }
    rec.onerror = () => setListening(false)
    rec.start()
    setListening(true)
  }

  return (
    <div className="relative">
      <textarea
        {...rest}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={`${className} ${supported ? "pr-12" : ""}`}
      />
      {supported && (
        <button
          type="button"
          onClick={() => (listening ? recRef.current?.stop() : start())}
          aria-label={listening ? "Stop dictation" : "Dictate"}
          title={listening ? "Stop" : "Speak instead of typing"}
          className={`absolute right-2 bottom-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
            listening ? "animate-pulse bg-danger text-white" : "text-muted hover:bg-subtle hover:text-fg"
          }`}
        >
          {listening ? <Square className="h-3.5 w-3.5 fill-current" /> : <Mic className="h-4 w-4" />}
        </button>
      )}
    </div>
  )
}
