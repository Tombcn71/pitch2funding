"use client"

import { useEffect, useRef } from "react"

/* Maten afgeleid van de Gemini-spraaklijn */
const SPACING = 15 // afstand tussen de middens van de stipjes (px)
const DOT = 11 // dikte van een stip (px)
const MAX_STRETCH = 22 // extra hoogte bij hard praten (px)
const SPEED = 100 // px per seconde naar links
const MAX_DOTS = 120

/** Grootte langs de lijn: links oplopend van klein naar vol, rechts een staart van kleine puntjes. */
function sizeAt(u: number) {
  if (u < 0.14) return 0.3 + 0.7 * (u / 0.14)
  if (u > 0.9) return 0.45
  return 1
}
/** Kleur langs de lijn: links heel licht, naar rechts fel, staart weer licht. */
function alphaAt(u: number) {
  if (u > 0.9) return 0.3
  return 0.12 + 0.88 * Math.pow(Math.min(1, u / 0.75), 1.3)
}

/**
 * Spraaklijn zoals bij Gemini: dikke blauwe stippen die continu van rechts naar links schuiven.
 * Als je praat rekken ze uit tot ronde staafjes; je stem loopt als golf naar links weg.
 * Er wordt niets opgenomen, alleen het volume gemeten.
 */
export function VoiceWave({ active }: { active: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null)
  const dotsRef = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    if (!active) return
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    let analyser: AnalyserNode | null = null
    let bins: Uint8Array<ArrayBuffer> | null = null
    let frame = 0
    let stopped = false
    let voice = 0
    let lastSlot = 0
    const levels = new Array(MAX_DOTS).fill(0) // volume per stip (index 0 = links)
    const start = performance.now()

    const tick = (t: number) => {
      const box = boxRef.current
      if (analyser && bins) {
        analyser.getByteFrequencyData(bins)
        const loud = bins.slice(2, 30).reduce((a, b) => a + b, 0) / (28 * 255)
        voice += (Math.min(1, loud * 3) - voice) * 0.35
      }
      if (box) {
        const w = box.clientWidth
        const count = Math.min(MAX_DOTS - 1, Math.floor(w / SPACING) + 1)
        const travelled = ((t - start) / 1000) * SPEED
        const slot = Math.floor(travelled / SPACING)
        // Elke stap: alles één plek naar links, het nieuwe volume komt rechts binnen
        for (; lastSlot < slot; lastSlot++) {
          levels.shift()
          levels.push(voice)
        }
        const offset = travelled % SPACING
        const base = MAX_DOTS - (count + 1) // levels-index van de meest linkse zichtbare stip
        for (let i = 0; i < MAX_DOTS; i++) {
          const el = dotsRef.current[i]
          if (!el) continue
          if (i > count) {
            el.style.opacity = "0"
            continue
          }
          const x = DOT / 2 + i * SPACING - offset
          const u = Math.max(0, x / w)
          const size = DOT * sizeAt(u)
          // Rechts (vóór de staart) volgt de stip je stem direct; verder naar links is het geschiedenis
          const lvl = u > 0.86 && u <= 0.9 ? Math.max(levels[base + i], voice) : levels[base + i]
          const stretch = u > 0.9 ? 0 : lvl * MAX_STRETCH * sizeAt(u)
          el.style.width = `${size}px`
          el.style.height = `${size + stretch}px`
          el.style.transform = `translate(${x - size / 2}px, -50%)`
          el.style.opacity = String(x < 0 ? 0 : alphaAt(u))
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    // Microfoonvolume, zodat de stippen uitrekken als je praat
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        ctx = new AudioContext()
        analyser = ctx.createAnalyser()
        analyser.fftSize = 128
        analyser.smoothingTimeConstant = 0.5
        ctx.createMediaStreamSource(stream).connect(analyser)
        bins = new Uint8Array(analyser.frequencyBinCount)
      } catch {
        // Geen volume beschikbaar: de stippen lopen gewoon door
      }
    })()

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((t) => t.stop())
      void ctx?.close()
    }
  }, [active])

  if (!active) return null
  return (
    <div ref={boxRef} className="pointer-events-none relative h-9 overflow-hidden" aria-hidden>
      {Array.from({ length: MAX_DOTS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            dotsRef.current[i] = el
          }}
          className="absolute top-1/2 left-0 rounded-full bg-primary opacity-0"
        />
      ))}
    </div>
  )
}
