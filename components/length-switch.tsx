"use client"

import { PITCH_LENGTHS, type PitchLength } from "@/lib/pitch-canvas"

/** Schakelaar: hoe lang mag de pitch worden? */
export function LengthSwitch({ value, onChange, className = "" }: { value: PitchLength; onChange: (v: PitchLength) => void; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-2 text-sm font-medium">How long is your pitch?</p>
      <div role="radiogroup" aria-label="Pitch length" className="inline-flex rounded-full border border-line bg-card p-1">
        {PITCH_LENGTHS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={value === m}
            onClick={() => onChange(m)}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-sm transition-colors ${
              value === m ? "bg-primary font-medium text-primary-fg" : "text-muted hover:text-fg"
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
    </div>
  )
}
